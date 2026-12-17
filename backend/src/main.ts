import { StandardSchemaValidationPipe } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { NestFactory } from '@nestjs/core';
import { AppModule, ObserveInstrument } from './app.module.js';
import type { Env } from './config/env.js';

async function bootstrap() {
  const app = await NestFactory.create(AppModule, {
    instrument: ObserveInstrument,
  });
  // SIGTERM closes the MongoDB connection and in-flight work cleanly.
  app.enableShutdownHooks();
  // Validates every parameter that declares a schema (@Body({ schema })); 400 otherwise.
  app.useGlobalPipes(new StandardSchemaValidationPipe());
  const config = app.get<ConfigService<Env, true>>(ConfigService);
  await app.listen(config.get('PORT', { infer: true }));
}
await bootstrap();
