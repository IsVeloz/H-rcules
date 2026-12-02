import { type BeforeApplicationShutdown, Inject, Injectable, Logger } from '@nestjs/common';
import { type Kysely, sql } from 'kysely';
import { CLOCK, type Clock } from '../common/clock';
import { DB } from '../database/database.module';
import type { Database } from '../database/database.types';
import { type AuditEntry, type ChainVerification, GENESIS_HASH, hashEntry, verifyChain } from './audit.chain';

export type NewAuditEntry = Omit<AuditEntry, 'seq' | 'occurredAt'> & { occurredAt?: Date };

const UNIQUE_VIOLATION = '23505';
const MAX_ATTEMPTS = 5;

/**
 * Registro de auditoría de solo agregar, encadenado por hash.
 * Las escrituras se serializan dentro del proceso y la clave primaria `seq` impide bifurcaciones entre procesos.
 */
@Injectable()
export class AuditService implements BeforeApplicationShutdown {
  private readonly logger = new Logger(AuditService.name);
  private queue: Promise<unknown> = Promise.resolve();

  constructor(
    @Inject(DB) private readonly db: Kysely<Database>,
    @Inject(CLOCK) private readonly clock: Clock,
  ) {}

  record(entry: NewAuditEntry): Promise<number> {
    const next = this.queue.then(() => this.appendWithRetry(entry));
    this.queue = next.catch(() => undefined);
    return next;
  }

  /** Espera a que se escriban todas las entradas encoladas. */
  async drain(): Promise<void> {
    let current: Promise<unknown>;
    do {
      current = this.queue;
      await current;
    } while (current !== this.queue);
  }

  /** Al apagar, no se pierde ninguna entrada pendiente: se escribe antes de cerrar la base. */
  async beforeApplicationShutdown(): Promise<void> {
    await this.drain();
  }

  async verify(): Promise<ChainVerification> {
    const rows = await this.db.selectFrom('audit.audit_event').selectAll().orderBy('seq', 'asc').execute();
    return verifyChain(
      rows.map((row) => ({
        seq: Number(row.seq),
        occurredAt: new Date(row.occurred_at),
        actorId: row.actor_id,
        action: row.action,
        resource: row.resource,
        subjectId: row.subject_id,
        purpose: row.purpose,
        outcome: row.outcome,
        prevHash: row.prev_hash,
        hash: row.hash,
      })),
    );
  }

  private async appendWithRetry(entry: NewAuditEntry): Promise<number> {
    for (let attempt = 1; ; attempt += 1) {
      try {
        return await this.append(entry);
      } catch (error) {
        const code = (error as { code?: string }).code;
        if (code !== UNIQUE_VIOLATION || attempt >= MAX_ATTEMPTS) {
          throw error;
        }
        this.logger.warn(`Conflicto de secuencia en auditoría; reintento ${attempt}`);
      }
    }
  }

  private async append(input: NewAuditEntry): Promise<number> {
    return this.db.transaction().execute(async (tx) => {
      const last = await tx
        .selectFrom('audit.audit_event')
        .select(['seq', 'hash'])
        .where('seq', '=', (eb) => eb.selectFrom('audit.audit_event').select(sql<number>`max(seq)`.as('m')))
        .executeTakeFirst();
      const entry: AuditEntry = {
        seq: last ? Number(last.seq) + 1 : 1,
        occurredAt: input.occurredAt ?? this.clock(),
        actorId: input.actorId,
        action: input.action,
        resource: input.resource,
        subjectId: input.subjectId,
        purpose: input.purpose,
        outcome: input.outcome,
      };
      const prevHash = last?.hash ?? GENESIS_HASH;
      await tx
        .insertInto('audit.audit_event')
        .values({
          seq: entry.seq,
          occurred_at: entry.occurredAt,
          actor_id: entry.actorId,
          action: entry.action,
          resource: entry.resource,
          subject_id: entry.subjectId,
          purpose: entry.purpose,
          outcome: entry.outcome,
          prev_hash: prevHash,
          hash: hashEntry(prevHash, entry),
        })
        .execute();
      return entry.seq;
    });
  }
}
