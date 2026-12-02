import { randomUUID } from 'node:crypto';
import { Inject, Injectable } from '@nestjs/common';
import type { Kysely } from 'kysely';
import { CLOCK, type Clock } from '../common/clock';
import { DB } from '../database/database.module';
import type { Database } from '../database/database.types';

/**
 * Traduce el id de Keycloak a un `subject_id` seudónimo. Los datos de salud solo conocen el seudónimo,
 * de modo que quien acceda a una base no sabe a quién pertenecen los datos de la otra.
 */
@Injectable()
export class SubjectService {
  constructor(
    @Inject(DB) private readonly db: Kysely<Database>,
    @Inject(CLOCK) private readonly clock: Clock,
  ) {}

  async resolveSubjectId(externalUserId: string): Promise<string> {
    await this.db
      .insertInto('identity.subject')
      .values({ id: randomUUID(), external_user_id: externalUserId, created_at: this.clock() })
      .onConflict((conflict) => conflict.column('external_user_id').doNothing())
      .execute();
    const row = await this.db
      .selectFrom('identity.subject')
      .select('id')
      .where('external_user_id', '=', externalUserId)
      .executeTakeFirstOrThrow();
    return row.id;
  }
}
