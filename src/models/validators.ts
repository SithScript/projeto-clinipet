import { ValidationError } from '../errors/ValidationError.js';

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** Data de hoje (fuso local) no formato AAAA-MM-DD. */
export const todayISO = (): string => new Date().toLocaleDateString('en-CA');

export function asRecord(input: unknown): Record<string, unknown> {
  if (typeof input !== 'object' || input === null || Array.isArray(input)) {
    throw new ValidationError('O corpo da requisição deve ser um objeto JSON');
  }
  return input as Record<string, unknown>;
}

export function requireText(value: unknown, field: string, max: number): string {
  if (typeof value !== 'string' || value.trim() === '') {
    throw new ValidationError(`${field} é obrigatório`);
  }
  const text = value.trim();
  if (text.length > max) {
    throw new ValidationError(`${field} deve ter no máximo ${max} caracteres`);
  }
  return text;
}

export function optionalText(value: unknown, field: string, max: number): string | null {
  if (value === undefined || value === null) return null;
  if (typeof value === 'string' && value.trim() === '') return null;
  return requireText(value, field, max);
}

export function requireUuid(value: unknown, field: string): string {
  if (typeof value !== 'string' || !UUID_REGEX.test(value)) {
    throw new ValidationError(`${field} deve ser um UUID válido`);
  }
  return value.toLowerCase();
}

export function requirePattern(value: unknown, field: string, regex: RegExp, hint: string): string {
  if (typeof value !== 'string' || !regex.test(value.trim())) {
    throw new ValidationError(`${field} inválido. ${hint}`);
  }
  return value.trim();
}

export function optionalEmail(value: unknown, field: string): string | null {
  const text = optionalText(value, field, 100);
  if (text !== null && !EMAIL_REGEX.test(text)) {
    throw new ValidationError(`${field} inválido`);
  }
  return text;
}

export function requireNumber(
  value: unknown,
  field: string,
  rules: { positive?: boolean; min?: number; max?: number },
): number {
  if (typeof value !== 'number' || !Number.isFinite(value)) {
    throw new ValidationError(`${field} deve ser um número`);
  }
  if (rules.positive && value <= 0) throw new ValidationError(`${field} deve ser maior que zero`);
  if (rules.min !== undefined && value < rules.min) {
    throw new ValidationError(`${field} deve ser no mínimo ${rules.min}`);
  }
  if (rules.max !== undefined && value > rules.max) {
    throw new ValidationError(`${field} deve ser no máximo ${rules.max}`);
  }
  return value;
}

export function requireBoolean(value: unknown, field: string, fallback?: boolean): boolean {
  if (value === undefined && fallback !== undefined) return fallback;
  if (typeof value !== 'boolean') throw new ValidationError(`${field} deve ser true ou false`);
  return value;
}

function isValidDate(text: string): boolean {
  const [y, m, d] = text.split('-').map(Number) as [number, number, number];
  const date = new Date(Date.UTC(y, m - 1, d));
  return date.getUTCFullYear() === y && date.getUTCMonth() === m - 1 && date.getUTCDate() === d;
}

/** Data AAAA-MM-DD válida; com `notFuture`, não aceita datas depois de hoje. */
export function requireDate(value: unknown, field: string, notFuture = false): string {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value) || !isValidDate(value)) {
    throw new ValidationError(`${field} deve ser uma data válida no formato AAAA-MM-DD`);
  }
  if (notFuture && value > todayISO()) {
    throw new ValidationError(`${field} não pode estar no futuro`);
  }
  return value;
}

/** Aceita 'AAAA-MM-DD HH:mm[:ss]' ou ISO e devolve 'AAAA-MM-DD HH:mm:ss' (formato DATETIME do MySQL). */
export function requireDateTime(value: unknown, field: string): string {
  const match =
    typeof value === 'string' ? /^(\d{4}-\d{2}-\d{2})[T ](\d{2}):(\d{2})(?::(\d{2}))?/.exec(value) : null;
  if (!match) {
    throw new ValidationError(`${field} deve estar no formato AAAA-MM-DD HH:mm[:ss]`);
  }
  const [, date = '', hh = '', mm = '', ss = '00'] = match;
  if (!isValidDate(date) || Number(hh) > 23 || Number(mm) > 59 || Number(ss) > 59) {
    throw new ValidationError(`${field} é uma data/hora inválida`);
  }
  return `${date} ${hh}:${mm}:${ss}`;
}
