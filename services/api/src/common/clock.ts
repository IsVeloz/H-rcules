/** Reloj inyectable para que las pruebas controlen el tiempo. */
export const CLOCK = Symbol('CLOCK');
export type Clock = () => Date;
export const systemClock: Clock = () => new Date();
