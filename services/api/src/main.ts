import 'reflect-metadata';
import { Logger } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { SwaggerModule } from '@nestjs/swagger';
import type { Kysely } from 'kysely';
import { AppModule } from './app.module';
import { ENV, type Env } from './config/env';
import { DB } from './database/database.module';
import type { Database } from './database/database.types';
import { migrate } from './database/migrate';
import { buildOpenApi, setupApp } from './setup-app';

async function bootstrap(): Promise<void> {
  const app = await NestFactory.create(AppModule, { bufferLogs: false });
  const env = app.get<Env>(ENV);
  const logger = new Logger('Bootstrap');
  setupApp(app);
  if (env.RUN_MIGRATIONS) {
    const applied = await migrate(app.get<Kysely<Database>>(DB));
    logger.log(applied.length ? `Migraciones aplicadas: ${applied.join(', ')}` : 'Sin migraciones pendientes');
  }
  if (env.NODE_ENV !== 'production') {
    SwaggerModule.setup('docs', app, buildOpenApi(app));
  }
  await app.listen(env.PORT);
  logger.log(`API escuchando en el puerto ${env.PORT}`);
}

void bootstrap();
