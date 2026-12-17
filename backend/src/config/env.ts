import { z } from 'zod';

/** 32 characters: the "change-me" placeholders from .env.example fail at boot. */
const SECRET_MIN_LENGTH = 32;
const secret = z.string().min(SECRET_MIN_LENGTH, { error: `must be at least ${SECRET_MIN_LENGTH} characters` });

const SECONDS_PER_UNIT: Record<string, number> = { s: 1, m: 60, h: 3_600, d: 86_400 };

/** "1d", "12h", "30m", "45s" or plain seconds ("3600"), as a number of seconds. */
const duration = z
  .string()
  .regex(/^[1-9]\d*[smhd]?$/, { error: 'use a duration like 1d, 12h, 30m or 3600' })
  .transform((value) => {
    const unit = SECONDS_PER_UNIT[value.at(-1) as string];
    return unit ? Number(value.slice(0, -1)) * unit : Number(value);
  });

/** PASSWORD_PEPPER_V1, PASSWORD_PEPPER_V2, ...: the number is the version stored with each hash. */
const PEPPER_KEY = /^PASSWORD_PEPPER_V([1-9]\d*)$/;

/**
 * Every environment variable the app reads, checked once at startup: a missing or
 * malformed value stops the app at boot, not at the first request that needs it.
 * Keep this in sync with `.env.example` and the contract in `../.claude/CLAUDE.md`.
 */
export const envSchema = z
  // Loose: the pepper variables are found by name pattern below.
  .looseObject({
    NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
    PORT: z.coerce.number().int().min(1).max(65535).default(3001),
    MONGODB_URI: z.url({ protocol: /^mongodb(\+srv)?$/ }),
    REDIS_URL: z.url({ protocol: /^rediss?$/ }),
    /**
     * Express "trust proxy": X-Forwarded-For is believed only from these
     * addresses. Default: loopback and private networks, where Next.js runs.
     */
    TRUST_PROXY: z.string().min(1).default('loopback, uniquelocal'),
    JWT_SECRET: secret,
    /** In seconds once parsed. */
    JWT_EXPIRES_IN: duration.prefault('1d'),
  })
  .transform((env, ctx) => {
    /**
     * Pepper rotation: add PASSWORD_PEPPER_V<n+1> and keep the older ones set.
     * New hashes use the highest version; a user hashed with an older one still
     * signs in, and their hash moves to the newest pepper then. Remove an old
     * version only once no user is stored with it.
     */
    const peppers = new Map<number, string>();
    for (const [key, value] of Object.entries(env)) {
      const version = PEPPER_KEY.exec(key)?.[1];
      // Docker Compose passes unset variables as "": treat them as missing.
      if (!version || value === '' || value === undefined) continue;
      const parsed = secret.safeParse(value);
      if (!parsed.success) {
        ctx.addIssue({ code: 'custom', path: [key], message: parsed.error.issues[0]?.message ?? 'invalid' });
      } else if (parsed.data === env.JWT_SECRET) {
        ctx.addIssue({ code: 'custom', path: [key], message: 'must differ from JWT_SECRET' });
      } else if ([...peppers.values()].includes(parsed.data)) {
        ctx.addIssue({ code: 'custom', path: [key], message: 'must differ from the other pepper versions' });
      } else {
        peppers.set(Number(version), parsed.data);
      }
    }
    if (peppers.size === 0 && ctx.issues.length === 0) {
      ctx.addIssue({ code: 'custom', path: ['PASSWORD_PEPPER_V1'], message: 'set at least one pepper' });
    }
    return {
      NODE_ENV: env.NODE_ENV,
      PORT: env.PORT,
      MONGODB_URI: env.MONGODB_URI,
      REDIS_URL: env.REDIS_URL,
      TRUST_PROXY: env.TRUST_PROXY,
      JWT_SECRET: env.JWT_SECRET,
      JWT_EXPIRES_IN: env.JWT_EXPIRES_IN,
      /** Every configured pepper by version; the highest is current. */
      PASSWORD_PEPPERS: peppers as ReadonlyMap<number, string>,
    };
  });

export type Env = z.output<typeof envSchema>;
