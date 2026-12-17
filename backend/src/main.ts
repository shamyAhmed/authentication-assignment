import { StandardSchemaValidationPipe } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { NestFactory } from '@nestjs/core';
import type { NestExpressApplication } from '@nestjs/platform-express';
import { AppModule, ObserveInstrument } from './app.module.js';
import type { Env } from './config/env.js';

async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule, {
    instrument: ObserveInstrument,
  });
  // SIGTERM closes the MongoDB connection and in-flight work cleanly.
  app.enableShutdownHooks();
  // Validates every parameter that declares a schema (@Body({ schema })); 400 otherwise.
  app.useGlobalPipes(new StandardSchemaValidationPipe());
  const config = app.get<ConfigService<Env, true>>(ConfigService);
  // req.ip is the client's address from X-Forwarded-For, but only when the request
  // comes from a trusted proxy (the Next.js server); anyone else could forge it.
  app.set('trust proxy', config.get('TRUST_PROXY', { infer: true }));
  await app.listen(config.get('PORT', { infer: true }));
}
await bootstrap();
