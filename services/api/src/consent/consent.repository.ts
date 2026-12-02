import { randomUUID } from 'node:crypto';
import { Inject, Injectable } from '@nestjs/common';
import type { Kysely } from 'kysely';
import { DB } from '../database/database.module';
import type { Database } from '../database/database.types';
import type { ConsentRecord } from './consent.policy';

export interface NewConsentRecord extends ConsentRecord {
  subjectId: string;
  actorId: string;
}

/** Acceso a `health.consent_record`. Solo inserta y lee: los registros nunca se editan ni se borran. */
@Injectable()
export class ConsentRepository {
  constructor(@Inject(DB) private readonly db: Kysely<Database>) {}

  async append(record: NewConsentRecord): Promise<void> {
    await this.db
      .insertInto('health.consent_record')
      .values({
        id: randomUUID(),
        subject_id: record.subjectId,
        purpose: record.purpose,
        text_version: record.textVersion,
        action: record.action,
        actor_id: record.actorId,
        occurred_at: record.occurredAt,
      })
      .execute();
  }

  async listForSubject(subjectId: string): Promise<ConsentRecord[]> {
    const rows = await this.db
      .selectFrom('health.consent_record')
      .select(['purpose', 'text_version', 'action', 'occurred_at'])
      .where('subject_id', '=', subjectId)
      .orderBy('occurred_at', 'asc')
      .execute();
    return rows.map((row) => ({
      purpose: row.purpose,
      textVersion: row.text_version,
      action: row.action,
      occurredAt: new Date(row.occurred_at),
    }));
  }
}
