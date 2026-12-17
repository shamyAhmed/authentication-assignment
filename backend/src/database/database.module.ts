import { Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { MongooseModule } from '@nestjs/mongoose';
import type { Env } from '../config/env.js';

/**
 * The one MongoDB connection, shared by every feature module through
 * `MongooseModule.forFeature()`. Mongoose closes it on shutdown (`enableShutdownHooks`).
 */
@Module({
  imports: [
    MongooseModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService<Env, true>) => ({
        uri: config.get('MONGODB_URI', { infer: true }),
        // Fail a query after 5s when no server is reachable, instead of the 30s default.
        serverSelectionTimeoutMS: 5_000,
        // At startup, retry a few times (MongoDB may still be starting), then exit.
        retryAttempts: 5,
        retryDelay: 2_000,
      }),
    }),
  ],
})
export class DatabaseModule {}
