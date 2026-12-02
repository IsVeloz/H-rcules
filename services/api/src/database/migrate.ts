import { type Kysely, sql } from 'kysely';
import type { Database } from './database.types';
import { MIGRATIONS, type Migration } from './migrations';

export interface MigrateOptions {
  /** En la base en memoria de las pruebas no existen las funciones plpgsql. */
  skipPostgresOnly?: boolean;
  migrations?: readonly Migration[];
}

/** Aplica en una transacción cada migración pendiente y la registra. Devuelve los ids aplicados. */
export async function migrate(db: Kysely<Database>, options: MigrateOptions = {}): Promise<string[]> {
  const migrations = options.migrations ?? MIGRATIONS;
  await sql`CREATE TABLE IF NOT EXISTS public.schema_migrations (id text PRIMARY KEY, applied_at timestamptz NOT NULL)`.execute(db);
  const applied = new Set(
    (await db.selectFrom('public.schema_migrations').select('id').execute()).map((row) => row.id),
  );
  const done: string[] = [];
  for (const migration of migrations) {
    if (applied.has(migration.id) || (migration.postgresOnly && options.skipPostgresOnly)) {
      continue;
    }
    await db.transaction().execute(async (tx) => {
      for (const statement of migration.statements) {
        await sql.raw(statement).execute(tx);
      }
      await tx.insertInto('public.schema_migrations').values({ id: migration.id, applied_at: new Date() }).execute();
    });
    done.push(migration.id);
  }
  return done;
}
