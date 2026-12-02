/** Roles del realm de Keycloak. */
export const ROLES = ['usuario', 'medico', 'nutricionista', 'kinesiologo', 'entrenador', 'admin'] as const;
export type Role = (typeof ROLES)[number];

export const PROFESSIONAL_ROLES: readonly Role[] = ['medico', 'nutricionista', 'kinesiologo', 'entrenador'];

export interface AuthUser {
  /** `sub` del token: id de la persona en Keycloak. Nunca llega a los datos de salud. */
  userId: string;
  roles: Role[];
}

export function isRole(value: unknown): value is Role {
  return typeof value === 'string' && (ROLES as readonly string[]).includes(value);
}
