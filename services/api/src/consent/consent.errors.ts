import { ConflictException, ForbiddenException, NotFoundException } from '@nestjs/common';

export class UnknownPurposeError extends NotFoundException {
  constructor(purpose: string) {
    super({ code: 'PURPOSE_UNKNOWN', message: `No existe el propósito «${purpose}»` });
  }
}

export class OutdatedConsentTextError extends ConflictException {
  constructor(purpose: string, current: string) {
    super({
      code: 'CONSENT_TEXT_OUTDATED',
      message: `El texto de «${purpose}» cambió; muestra la versión ${current} antes de aceptar`,
      currentTextVersion: current,
    });
  }
}

export class ConsentRequiredError extends ForbiddenException {
  constructor(purpose: string) {
    super({ code: 'CONSENT_REQUIRED', message: `Falta el consentimiento vigente para «${purpose}»`, purpose });
  }
}
