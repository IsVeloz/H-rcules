import type { PurposeCode } from './consent.catalog';

export const CONSENT_EVENTS = {
  granted: 'consent.granted',
  revoked: 'consent.revoked',
  denied: 'consent.denied',
} as const;

export interface ConsentEvent {
  subjectId: string;
  purpose: PurposeCode;
  actorId: string;
  occurredAt: Date;
  textVersion?: string;
}
