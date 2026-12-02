import { createHash } from 'node:crypto';

export const GENESIS_HASH = '0'.repeat(64);

export interface AuditEntry {
  seq: number;
  occurredAt: Date;
  actorId: string;
  action: string;
  resource: string;
  subjectId: string | null;
  purpose: string | null;
  outcome: 'allowed' | 'denied' | 'recorded';
}

/** Hash de un evento: SHA-256 del hash anterior más el evento en JSON con orden fijo de campos. */
export function hashEntry(prevHash: string, entry: AuditEntry): string {
  const canonical = JSON.stringify([
    entry.seq,
    entry.occurredAt.toISOString(),
    entry.actorId,
    entry.action,
    entry.resource,
    entry.subjectId,
    entry.purpose,
    entry.outcome,
  ]);
  return createHash('sha256').update(`${prevHash}|${canonical}`).digest('hex');
}

export interface StoredAuditEntry extends AuditEntry {
  prevHash: string;
  hash: string;
}

export interface ChainVerification {
  valid: boolean;
  checked: number;
  /** Primer `seq` donde la cadena se rompe. */
  brokenAt: number | null;
}

/** Recorre la cadena en orden y detecta eventos alterados, borrados o insertados. */
export function verifyChain(entries: readonly StoredAuditEntry[]): ChainVerification {
  let prev = GENESIS_HASH;
  let expectedSeq = 1;
  for (const entry of entries) {
    if (entry.seq !== expectedSeq || entry.prevHash !== prev || hashEntry(prev, entry) !== entry.hash) {
      return { valid: false, checked: expectedSeq - 1, brokenAt: entry.seq };
    }
    prev = entry.hash;
    expectedSeq += 1;
  }
  return { valid: true, checked: entries.length, brokenAt: null };
}
