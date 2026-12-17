import { HttpException, HttpStatus, type ExecutionContext } from '@nestjs/common';
import type { Reflector } from '@nestjs/core';
import type { RateLimitRule } from './rate-limit.decorator.js';
import { RateLimitGuard } from './rate-limit.guard.js';
import type { RateLimitService } from './rate-limit.service.js';

const byIp: RateLimitRule = { name: 'sign-in', by: 'ip', limit: 2, windowSeconds: 60 };
const byEmail: RateLimitRule = { name: 'sign-in', by: 'email', limit: 2, windowSeconds: 60 };

/** An in-memory stand-in for Redis: a count per key, and a fixed TTL. */
function setup(rules: RateLimitRule[]) {
  const counts = new Map<string, number>();
  const limits = {
    hit: vi.fn(async (key: string) => {
      counts.set(key, (counts.get(key) ?? 0) + 1);
      return { count: counts.get(key) as number, resetIn: 42 };
    }),
  };
  const reflector = { getAllAndOverride: () => rules } as unknown as Reflector;
  const guard = new RateLimitGuard(reflector, limits as unknown as RateLimitService);
  const setHeader = vi.fn();
  const call = (ip: string, body: unknown) =>
    guard.canActivate({
      getHandler: () => undefined,
      getClass: () => undefined,
      switchToHttp: () => ({ getRequest: () => ({ ip, body }), getResponse: () => ({ setHeader }) }),
    } as unknown as ExecutionContext);
  return { call, limits, setHeader };
}

async function status(promise: Promise<boolean>): Promise<number> {
  try {
    await promise;
    return HttpStatus.OK;
  } catch (error) {
    return (error as HttpException).getStatus();
  }
}

describe('RateLimitGuard', () => {
  it('lets requests through up to the limit, then answers 429 with Retry-After', async () => {
    const { call, setHeader } = setup([byIp]);
    expect(await status(call('1.1.1.1', {}))).toBe(200);
    expect(await status(call('1.1.1.1', {}))).toBe(200);
    expect(await status(call('1.1.1.1', {}))).toBe(429);
    expect(setHeader).toHaveBeenCalledWith('Retry-After', '42');
    // Another address has its own count.
    expect(await status(call('2.2.2.2', {}))).toBe(200);
  });

  it('counts an email the way the schema reads it, from any address, and never stores it', async () => {
    const { call, limits } = setup([byEmail]);
    await call('1.1.1.1', { email: 'Ada@Example.com' });
    await call('2.2.2.2', { email: '  ada@example.com ' });
    expect(await status(call('3.3.3.3', { email: 'ADA@EXAMPLE.COM' }))).toBe(429);
    const keys = limits.hit.mock.calls.map(([key]) => key);
    expect(new Set(keys).size).toBe(1);
    expect(keys[0]).toMatch(/^rate-limit:sign-in:email:[0-9a-f]{64}$/);
  });

  it('skips the email rule when the body has no email', async () => {
    const { call, limits } = setup([byEmail]);
    expect(await status(call('1.1.1.1', { email: 42 }))).toBe(200);
    expect(limits.hit).not.toHaveBeenCalled();
  });

  it('lets requests through when Redis is down', async () => {
    const { call, limits } = setup([byIp]);
    limits.hit.mockRejectedValue(new Error('connection refused'));
    expect(await status(call('1.1.1.1', {}))).toBe(200);
  });
});
