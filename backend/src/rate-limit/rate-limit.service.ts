import { Inject, Injectable } from '@nestjs/common';
import { REDIS, type Redis } from '../redis/redis.module.js';

export interface Hit {
  /** Requests counted in the current window, this one included. */
  count: number;
  /** Seconds until the window ends and the count starts again. */
  resetIn: number;
}

/**
 * A fixed-window counter: INCR a key, and give it a TTL on the first hit so the
 * window ends by itself. One MULTI, so the count and its TTL are set together:
 * a crash between them can't leave a counter that never expires.
 */
@Injectable()
export class RateLimitService {
  constructor(@Inject(REDIS) private readonly redis: Redis) {}

  async hit(key: string, windowSeconds: number): Promise<Hit> {
    const [count, , ttl] = await this.redis
      .multi()
      .incr(key)
      .expire(key, windowSeconds, 'NX') // only when the key has no TTL yet: the first hit
      .ttl(key)
      .exec();
    return { count: Number(count), resetIn: Math.max(Number(ttl), 1) };
  }
}
