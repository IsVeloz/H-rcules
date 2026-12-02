import { Injectable, Logger } from '@nestjs/common';
import { OnEvent } from '@nestjs/event-emitter';
import { CONSENT_EVENTS, type ConsentEvent } from '../consent';
import { AuditService } from './audit.service';

/** Convierte los eventos de consentimiento en entradas de auditoría. */
@Injectable()
export class AuditListener {
  private readonly logger = new Logger(AuditListener.name);

  constructor(private readonly audit: AuditService) {}

  @OnEvent(CONSENT_EVENTS.granted, { async: true, promisify: true })
  onGranted(event: ConsentEvent): Promise<void> {
    return this.write('consent.grant', 'recorded', event);
  }

  @OnEvent(CONSENT_EVENTS.revoked, { async: true, promisify: true })
  onRevoked(event: ConsentEvent): Promise<void> {
    return this.write('consent.revoke', 'recorded', event);
  }

  @OnEvent(CONSENT_EVENTS.denied, { async: true, promisify: true })
  onDenied(event: ConsentEvent): Promise<void> {
    return this.write('consent.check', 'denied', event);
  }

  private async write(action: string, outcome: 'recorded' | 'denied', event: ConsentEvent): Promise<void> {
    try {
      await this.audit.record({
        actorId: event.actorId,
        action,
        resource: `consent/${event.purpose}`,
        subjectId: event.subjectId,
        purpose: event.purpose,
        outcome,
        occurredAt: event.occurredAt,
      });
    } catch (error) {
      // Una falla de auditoría no se pierde en silencio: se registra para alertar en observabilidad.
      this.logger.error(`No se pudo auditar ${action}: ${error instanceof Error ? error.message : String(error)}`);
    }
  }
}
