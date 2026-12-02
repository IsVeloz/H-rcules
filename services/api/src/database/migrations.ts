export interface Migration {
  id: string;
  /** Solo para PostgreSQL real (por ejemplo, funciones plpgsql); se omite en la base en memoria de las pruebas. */
  postgresOnly?: boolean;
  statements: string[];
}

/** Migraciones en orden. Nunca se edita una migración aplicada: se agrega una nueva. */
export const MIGRATIONS: readonly Migration[] = [
  {
    id: '0001_esquemas_base',
    statements: [
      'CREATE SCHEMA IF NOT EXISTS identity',
      'CREATE SCHEMA IF NOT EXISTS health',
      'CREATE SCHEMA IF NOT EXISTS audit',
      `CREATE TABLE identity.subject (
        id uuid PRIMARY KEY,
        external_user_id text NOT NULL UNIQUE,
        created_at timestamptz NOT NULL
      )`,
      `CREATE TABLE health.consent_record (
        id uuid PRIMARY KEY,
        subject_id uuid NOT NULL,
        purpose text NOT NULL,
        text_version text NOT NULL,
        action text NOT NULL CHECK (action IN ('granted', 'revoked')),
        actor_id text NOT NULL,
        occurred_at timestamptz NOT NULL
      )`,
      'CREATE INDEX consent_record_subject_idx ON health.consent_record (subject_id, purpose, occurred_at)',
      `CREATE TABLE audit.audit_event (
        seq integer PRIMARY KEY,
        occurred_at timestamptz NOT NULL,
        actor_id text NOT NULL,
        action text NOT NULL,
        resource text NOT NULL,
        subject_id uuid,
        purpose text,
        outcome text NOT NULL CHECK (outcome IN ('allowed', 'denied', 'recorded')),
        prev_hash text NOT NULL,
        hash text NOT NULL UNIQUE
      )`,
    ],
  },
  {
    id: '0002_solo_agregar',
    postgresOnly: true,
    statements: [
      `CREATE OR REPLACE FUNCTION audit.forbid_change() RETURNS trigger LANGUAGE plpgsql AS $$
       BEGIN
         RAISE EXCEPTION 'Tabla de solo agregar: % no permitido en %', TG_OP, TG_TABLE_NAME;
       END $$`,
      `CREATE TRIGGER consent_record_append_only BEFORE UPDATE OR DELETE ON health.consent_record
       FOR EACH ROW EXECUTE FUNCTION audit.forbid_change()`,
      `CREATE TRIGGER audit_event_append_only BEFORE UPDATE OR DELETE ON audit.audit_event
       FOR EACH ROW EXECUTE FUNCTION audit.forbid_change()`,
    ],
  },
];
