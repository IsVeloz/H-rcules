import { Global, Inject, Logger, Module, type OnApplicationShutdown } from '@nestjs/common';
import { Kysely, PostgresDialect } from 'kysely';
import { Pool } from 'pg';
import { ENV, type Env } from '../config/env';
import type { Database } from './database.types';

/** Token de inyección de la conexión Kysely. */
export const DB = Symbol('DB');

const logger = new Logger('Database');

@Global()
@Module({
  providers: [
    {
      provide: DB,
      inject: [ENV],
      useFactory: (env: Env): Kysely<Database> => {
        const pool = new Pool({ connectionString: env.DATABASE_URL, max: 10, connectionTimeoutMillis: 5_000 });
        // Sin este manejador, una conexión inactiva que se corta (reinicio de PostgreSQL, red) derriba el proceso.
        // El pool descarta la conexión dañada y abre otra en la siguiente consulta.
        pool.on('error', (error) => logger.error(`Conexión inactiva perdida: ${error.message}`));
        return new Kysely<Database>({ dialect: new PostgresDialect({ pool }) });
      },
    },
  ],
  exports: [DB],
})
export class DatabaseModule implements OnApplicationShutdown {
  constructor(@Inject(DB) private readonly db: Kysely<Database>) {}

  async onApplicationShutdown(): Promise<void> {
    await this.db.destroy();
  }
}
