import { ValidationError } from '../errors/ValidationError.js';
import { asRecord, requireBoolean, requireUuid } from './validators.js';

/** Vínculo N:N entre pet e tutor (tabela pet_tutores). */
export interface TutorVinculo {
  tutor_id: string;
  responsavel_financeiro: boolean;
}

/** Corpo de POST /pets/:petId/tutores */
export function parseNovoVinculo(input: unknown): TutorVinculo {
  const body = asRecord(input);
  return {
    tutor_id: requireUuid(body['tutor_id'], 'tutor_id'),
    responsavel_financeiro: requireBoolean(body['responsavel_financeiro'], 'responsavel_financeiro', false),
  };
}

/** Regra 1: ao criar o pet, informar >= 1 tutor e exatamente 1 responsável financeiro. */
export function parseListaDeTutores(input: unknown): TutorVinculo[] {
  if (!Array.isArray(input) || input.length === 0) {
    throw new ValidationError('tutores deve ser uma lista com ao menos um tutor');
  }
  const vinculos = input.map(parseNovoVinculo);
  if (new Set(vinculos.map((v) => v.tutor_id)).size !== vinculos.length) {
    throw new ValidationError('tutores contém um tutor repetido');
  }
  if (vinculos.filter((v) => v.responsavel_financeiro).length !== 1) {
    throw new ValidationError('Exatamente um tutor deve ser o responsável financeiro');
  }
  return vinculos;
}

/** Corpo de PUT /pets/:petId/tutores/:tutorId */
export function parseResponsavel(input: unknown): boolean {
  return requireBoolean(asRecord(input)['responsavel_financeiro'], 'responsavel_financeiro');
}
