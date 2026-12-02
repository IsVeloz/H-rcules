import { GENESIS_HASH, hashEntry, type StoredAuditEntry, verifyChain } from './audit.chain';

function chain(n: number): StoredAuditEntry[] {
  const out: StoredAuditEntry[] = [];
  let prev = GENESIS_HASH;
  for (let seq = 1; seq <= n; seq += 1) {
    const entry = {
      seq,
      occurredAt: new Date(Date.UTC(2026, 11, 2, 12, 0, seq)),
      actorId: 'u1',
      action: 'consent.grant',
      resource: 'consent/salud',
      subjectId: '3f2a9c1e-5b7d-4e8a-9c21-7d4e5f6a8b90',
      purpose: 'salud',
      outcome: 'recorded' as const,
    };
    const hash = hashEntry(prev, entry);
    out.push({ ...entry, prevHash: prev, hash });
    prev = hash;
  }
  return out;
}

describe('verifyChain', () => {
  it('acepta una cadena íntegra', () => {
    expect(verifyChain(chain(5))).toEqual({ valid: true, checked: 5, brokenAt: null });
  });

  it('detecta un evento alterado', () => {
    const entries = chain(5);
    entries[2] = { ...entries[2]!, actorId: 'intruso' };
    expect(verifyChain(entries)).toEqual({ valid: false, checked: 2, brokenAt: 3 });
  });

  it('detecta un evento borrado', () => {
    const entries = chain(5);
    entries.splice(1, 1);
    expect(verifyChain(entries).brokenAt).toBe(3);
  });

  it('el hash cambia si cambia cualquier campo', () => {
    const [first] = chain(1);
    const base = hashEntry(GENESIS_HASH, first!);
    expect(hashEntry(GENESIS_HASH, { ...first!, outcome: 'denied' })).not.toBe(base);
    expect(hashEntry(GENESIS_HASH, { ...first!, purpose: null })).not.toBe(base);
  });
});
