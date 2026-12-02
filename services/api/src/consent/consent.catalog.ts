/** Propósitos de consentimiento. Cambiar el texto de uno exige subir su versión: la persona debe volver a aceptar. */
export const PURPOSE_CODES = [
  'cuenta',
  'salud',
  'evaluacion_corporal',
  'supervision_profesional',
  'guardar_fotos',
  'investigacion',
] as const;
export type PurposeCode = (typeof PURPOSE_CODES)[number];

export interface Purpose {
  code: PurposeCode;
  title: string;
  description: string;
  required: boolean;
  textVersion: string;
}

export const PURPOSES: readonly Purpose[] = [
  { code: 'cuenta', title: 'Cuenta', description: 'Nombre, correo y fecha de nacimiento.', required: true, textVersion: '2026-12-v1' },
  { code: 'salud', title: 'Datos de salud', description: 'Cuestionario PAR-Q, dolor y esfuerzo reportados.', required: true, textVersion: '2026-12-v1' },
  { code: 'evaluacion_corporal', title: 'Evaluación corporal', description: 'Métricas calculadas por la cámara en tu teléfono; nunca las fotos.', required: true, textVersion: '2026-12-v1' },
  { code: 'supervision_profesional', title: 'Supervisión profesional', description: 'Que tu profesional asignado vea tu caso y ajuste tu plan.', required: true, textVersion: '2026-12-v1' },
  { code: 'guardar_fotos', title: 'Guardar fotos', description: 'Subir fotos cifradas para comparar tu avance.', required: false, textVersion: '2026-12-v1' },
  { code: 'investigacion', title: 'Investigación', description: 'Uso de datos anonimizados para mejorar los modelos.', required: false, textVersion: '2026-12-v1' },
];

export function findPurpose(code: string): Purpose | undefined {
  return PURPOSES.find((purpose) => purpose.code === code);
}
