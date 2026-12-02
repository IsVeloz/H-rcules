import type { ColumnType } from 'kysely';

/** Esquema `identity`: lo único que identifica a una persona. */
export interface SubjectTable {
  id: string;
  external_user_id: string;
  created_at: ColumnType<Date, Date, never>;
}

/** Esquema `health`: registros de consentimiento, solo se agregan. */
export interface ConsentRecordTable {
  id: string;
  subject_id: string;
  purpose: string;
  text_version: string;
  action: 'granted' | 'revoked';
  actor_id: string;
  occurred_at: ColumnType<Date, Date, never>;
}

/** Esquema `audit`: eventos encadenados por hash. */
export interface AuditEventTable {
  seq: number;
  occurred_at: ColumnType<Date, Date, never>;
  actor_id: string;
  action: string;
  resource: string;
  subject_id: string | null;
  purpose: string | null;
  outcome: 'allowed' | 'denied' | 'recorded';
  prev_hash: string;
  hash: string;
}

export interface SchemaMigrationTable {
  id: string;
  applied_at: ColumnType<Date, Date, never>;
}

export interface Database {
  'identity.subject': SubjectTable;
  'health.consent_record': ConsentRecordTable;
  'audit.audit_event': AuditEventTable;
  'public.schema_migrations': SchemaMigrationTable;
}
