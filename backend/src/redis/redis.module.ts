import { Inject, Logger, Module, type OnApplicationShutdown } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { createClient } from 'redis';
import type { Env } from '../config/env.js';

export const REDIS = Symbol('REDIS');

const createRedis = (url: string) =>
  createClient({
    url,
    // While disconnected, commands fail at once instead of queueing: callers
    // decide what an outage means (the rate limiter lets requests through).
    disableOfflineQueue: true,
  });

export type Redis = ReturnType<typeof createRedis>;

/** One Redis connection for the app, injected with @Inject(REDIS). */
@Module({
  providers: [
    {
      provide: REDIS,
      inject: [ConfigService],
      useFactory: async (config: ConfigService<Env, true>): Promise<Redis> => {
        const logger = new Logger('Redis');
        const client = createRedis(config.get('REDIS_URL', { infer: true }));
        client.on('error', (error: unknown) => logger.error(`Redis: ${String(error)}`));
        await client.connect();
        return client;
      },
    },
  ],
  exports: [REDIS],
})
export class RedisModule implements OnApplicationShutdown {
  constructor(@Inject(REDIS) private readonly redis: Redis) {}

  async onApplicationShutdown(): Promise<void> {
    if (this.redis.isOpen) await this.redis.close();
  }
}
