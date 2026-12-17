import { envSchema } from './env.js';

const base = {
  MONGODB_URI: 'mongodb://localhost:27017/auth',
  REDIS_URL: 'redis://localhost:6379',
  JWT_SECRET: 'j'.repeat(40),
  PASSWORD_PEPPER_V1: 'a'.repeat(40),
};

const issues = (env: Record<string, string>) =>
  envSchema.safeParse(env).error?.issues.map((issue) => `${issue.path.join('.')}: ${issue.message}`);

describe('envSchema', () => {
  it('parses defaults and the token lifetime in seconds', () => {
    const env = envSchema.parse(base);
    expect(env.PORT).toBe(3001);
    expect(env.JWT_EXPIRES_IN).toBe(86_400);
    expect(envSchema.parse({ ...base, JWT_EXPIRES_IN: '12h' }).JWT_EXPIRES_IN).toBe(43_200);
    expect(envSchema.parse({ ...base, JWT_EXPIRES_IN: '900' }).JWT_EXPIRES_IN).toBe(900);
  });

  it('collects every pepper version, ignoring empty ones', () => {
    const env = envSchema.parse({ ...base, PASSWORD_PEPPER_V2: 'b'.repeat(40), PASSWORD_PEPPER_V3: '' });
    expect([...env.PASSWORD_PEPPERS.keys()].sort((a, b) => a - b)).toEqual([1, 2]);
    expect(env.PASSWORD_PEPPERS.get(2)).toBe('b'.repeat(40));
  });

  it('needs at least one pepper', () => {
    const { PASSWORD_PEPPER_V1: _, ...env } = base;
    expect(issues(env)).toEqual(['PASSWORD_PEPPER_V1: set at least one pepper']);
  });

  it('rejects placeholders, reused secrets and bad durations', () => {
    expect(issues({ ...base, PASSWORD_PEPPER_V1: 'change-me' })).toEqual([
      'PASSWORD_PEPPER_V1: must be at least 32 characters',
    ]);
    expect(issues({ ...base, PASSWORD_PEPPER_V1: base.JWT_SECRET })).toEqual([
      'PASSWORD_PEPPER_V1: must differ from JWT_SECRET',
    ]);
    expect(issues({ ...base, PASSWORD_PEPPER_V2: base.PASSWORD_PEPPER_V1 })).toEqual([
      'PASSWORD_PEPPER_V2: must differ from the other pepper versions',
    ]);
    expect(issues({ ...base, JWT_EXPIRES_IN: '1 day' })?.[0]).toMatch(/^JWT_EXPIRES_IN/);
    expect(issues({ ...base, JWT_SECRET: 'short' })?.[0]).toBe('JWT_SECRET: must be at least 32 characters');
  });
});
