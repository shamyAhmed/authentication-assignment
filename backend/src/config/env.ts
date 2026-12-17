import { z } from 'zod';

/**
 * Every environment variable the app reads, checked once at startup: a missing or
 * malformed value stops the app at boot, not at the first request that needs it.
 * Keep this in sync with `.env.example` and the contract in `../.claude/CLAUDE.md`.
 */
export const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().int().min(1).max(65535).default(3001),
  MONGODB_URI: z.url({ protocol: /^mongodb(\+srv)?$/ }),
});

export type Env = z.infer<typeof envSchema>;
