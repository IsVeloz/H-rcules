/** Hércules UI: componentes React 18 expuestos en window.Hercules. Requieren tokens.css y bundle.css. */
import type { ReactNode, MouseEventHandler, ChangeEventHandler } from 'react';

export type IconName = 'today' | 'progress' | 'messages' | 'profile' | 'info' | 'shield' | 'check';

export interface ButtonProps {
  /** primary: acción principal (bronce). brand: acción de marca (pátina). secondary: alternativa con borde. ghost: enlace. */
  variant?: 'primary' | 'brand' | 'secondary' | 'ghost';
  size?: 'md' | 'lg';
  fullWidth?: boolean;
  disabled?: boolean;
  /** Si se da, se dibuja como enlace <a>. */
  href?: string;
  type?: 'button' | 'submit' | 'reset';
  icon?: IconName;
  onClick?: MouseEventHandler;
  children: ReactNode;
}

export interface TextFieldProps {
  label: string;
  type?: 'text' | 'email' | 'password' | 'number' | 'date';
  value?: string;
  defaultValue?: string;
  placeholder?: string;
  autoComplete?: string;
  /** Texto de ayuda bajo el campo. */
  hint?: string;
  /** Mensaje de error; reemplaza la ayuda y marca el campo como inválido. */
  error?: string;
  onChange?: ChangeEventHandler<HTMLInputElement>;
}

export interface SwitchRowProps {
  title: string;
  description?: string;
  checked?: boolean;
  defaultChecked?: boolean;
  /** Permiso obligatorio: muestra una insignia en lugar del interruptor. */
  required?: boolean;
  requiredLabel?: string;
  onChange?: (checked: boolean) => void;
}

export interface ChipProps {
  selected?: boolean;
  /** Segunda línea pequeña (por ejemplo, «Prueba de admisión»). */
  subtitle?: string;
  /** Selección en bronce sólido, para filtros principales. */
  strong?: boolean;
  onClick?: MouseEventHandler;
  children: ReactNode;
}

export interface BadgeProps {
  tone?: 'neutral' | 'success' | 'warning' | 'danger';
  children: ReactNode;
}

export interface CardProps {
  tone?: 'default' | 'dark';
  as?: 'section' | 'article' | 'div';
  label?: string;
  className?: string;
  children: ReactNode;
}

export interface ExerciseRowProps {
  index?: number;
  name: string;
  /** Series, repeticiones, carga y esfuerzo. */
  detail?: string;
  tag?: string;
  href?: string;
}

export interface ProgressBarProps {
  value: number;
  max?: number;
  label?: string;
  ariaLabel?: string;
  tone?: 'light' | 'dark';
}

export interface NoticeProps {
  /** warning: avisos. clinical: límites o notas del profesional. danger: errores. */
  tone?: 'warning' | 'clinical' | 'danger';
  title?: string;
  children: ReactNode;
}

export interface TabBarItem {
  label: string;
  icon: IconName;
  href?: string;
  active?: boolean;
  /** Texto accesible del punto de aviso, por ejemplo «1 sin leer». */
  badge?: string;
  onClick?: MouseEventHandler;
}
export interface TabBarProps {
  items: TabBarItem[];
  label?: string;
}

export interface StatTileProps {
  value: string;
  label: string;
}

export interface YesNoQuestionProps {
  question: string;
  legend?: string;
  value?: 'si' | 'no' | null;
  defaultValue?: 'si' | 'no' | null;
  onChange?: (value: 'si' | 'no') => void;
}
