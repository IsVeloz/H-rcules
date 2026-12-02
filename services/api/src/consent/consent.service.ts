import { Inject, Injectable } from '@nestjs/common';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { CLOCK, type Clock } from '../common/clock';
import { ENV, type Env } from '../config/env';
import { findPurpose, type Purpose, type PurposeCode, PURPOSES } from './consent.catalog';
import { OutdatedConsentTextError, ConsentRequiredError, UnknownPurposeError } from './consent.errors';
import { CONSENT_EVENTS, type ConsentEvent } from './consent.events';
import { computeState, isAllowed, type PurposeState } from './consent.policy';
import { ConsentRepository } from './consent.repository';

interface CacheEntry {
  state: PurposeState[];
  expiresAt: number;
}

/**
 * La puerta de cada dato: otorga, revoca y verifica consentimientos.
 * Todo módulo que toque datos de salud llama a `assertAllowed` antes de operar.
 */
@Injectable()
export class ConsentService {
  private readonly cache = new Map<string, CacheEntry>();

  constructor(
    private readonly repository: ConsentRepository,
    private readonly events: EventEmitter2,
    @Inject(CLOCK) private readonly clock: Clock,
    @Inject(ENV) private readonly env: Env,
  ) {}

  listPurposes(): readonly Purpose[] {
    return PURPOSES;
  }

  async getState(subjectId: string): Promise<PurposeState[]> {
    const now = this.clock().getTime();
    const cached = this.cache.get(subjectId);
    if (cached && cached.expiresAt > now) {
      return cached.state;
    }
    const state = computeState(PURPOSES, await this.repository.listForSubject(subjectId));
    if (this.env.CONSENT_CACHE_TTL_MS > 0) {
      this.cache.set(subjectId, { state, expiresAt: now + this.env.CONSENT_CACHE_TTL_MS });
    }
    return state;
  }

  /** Acepta un propósito. Idempotente si ya estaba aceptado en la versión vigente. */
  async grant(subjectId: string, purposeCode: string, textVersion: string, actorId: string): Promise<PurposeState[]> {
    const purpose = this.requirePurpose(purposeCode);
    if (textVersion !== purpose.textVersion) {
      throw new OutdatedConsentTextError(purpose.code, purpose.textVersion);
    }
    const before = await this.getState(subjectId);
    if (isAllowed(before, purpose.code)) {
      return before;
    }
    const occurredAt = this.clock();
    await this.repository.append({ subjectId, actorId, purpose: purpose.code, textVersion, action: 'granted', occurredAt });
    this.cache.delete(subjectId);
    this.emit(CONSENT_EVENTS.granted, { subjectId, purpose: purpose.code, actorId, occurredAt, textVersion });
    return this.getState(subjectId);
  }

  /** Revoca un propósito con efecto inmediato. Idempotente si no estaba aceptado. */
  async revoke(subjectId: string, purposeCode: string, actorId: string): Promise<PurposeState[]> {
    const purpose = this.requirePurpose(purposeCode);
    const before = await this.getState(subjectId);
    const current = before.find((entry) => entry.purpose === purpose.code);
    if (!current || current.status === 'revoked' || current.status === 'pending') {
      return before;
    }
    const occurredAt = this.clock();
    await this.repository.append({
      subjectId,
      actorId,
      purpose: purpose.code,
      textVersion: current.textVersion ?? purpose.textVersion,
      action: 'revoked',
      occurredAt,
    });
    this.cache.delete(subjectId);
    this.emit(CONSENT_EVENTS.revoked, { subjectId, purpose: purpose.code, actorId, occurredAt });
    return this.getState(subjectId);
  }

  /** Lanza `ConsentRequiredError` y deja registro en auditoría si no hay consentimiento vigente. */
  async assertAllowed(subjectId: string, purpose: PurposeCode, actorId: string): Promise<void> {
    const state = await this.getState(subjectId);
    if (!isAllowed(state, purpose)) {
      this.emit(CONSENT_EVENTS.denied, { subjectId, purpose, actorId, occurredAt: this.clock() });
      throw new ConsentRequiredError(purpose);
    }
  }

  private requirePurpose(code: string): Purpose {
    const purpose = findPurpose(code);
    if (!purpose) {
      throw new UnknownPurposeError(code);
    }
    return purpose;
  }

  private emit(name: string, event: ConsentEvent): void {
    this.events.emit(name, event);
  }
}
