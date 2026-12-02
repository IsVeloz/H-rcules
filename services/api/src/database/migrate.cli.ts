import { Kysely, PostgresDialect } from 'kysely';
import { Pool } from 'pg';
import { loadEnv } from '../config/env';
import type { Database } from './database.types';
import { migrate } from './migrate';

async function main(): Promise<void> {
  const env = loadEnv();
  const db = new Kysely<Database>({ dialect: new PostgresDialect({ pool: new Pool({ connectionString: env.DATABASE_URL }) }) });
  try {
    const applied = await migrate(db);
    process.stdout.write(applied.length ? `Migraciones aplicadas: ${applied.join(', ')}\n` : 'Sin migraciones pendientes\n');
  } finally {
    await db.destroy();
  }
}

main().catch((error: unknown) => {
  process.stderr.write(`${error instanceof Error ? error.message : String(error)}\n`);
  process.exit(1);
});
