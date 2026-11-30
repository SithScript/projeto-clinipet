import { describe, expect, it } from 'vitest';
import { ValidationError } from '../errors/ValidationError.js';
import { Consulta } from '../models/Consulta.js';
import { Especialidade } from '../models/Especialidade.js';
import { parseListaDeTutores } from '../models/PetTutor.js';
import { Pet } from '../models/Pet.js';
import { Tutor } from '../models/Tutor.js';
import { requireUuid } from '../models/validators.js';
import { Veterinario } from '../models/Veterinario.js';

const ID_A = '00000005-0000-4000-8000-000000000001';
const ID_B = '00000005-0000-4000-8000-000000000002';
const ID_RACA = '00000004-0000-4000-8000-000000000001';

describe('models e validações', () => {
  it('Especialidade: rejeita nome vazio e gera UUID automaticamente', () => {
    expect(() => Especialidade.from({ nome: '   ' })).toThrow(ValidationError);
    const ok = Especialidade.from({ nome: 'Cardiologia' });
    expect(() => requireUuid(ok.id, 'id')).not.toThrow();
    expect(ok.toJSON()).toEqual({ id: ok.id, nome: 'Cardiologia' });
  });

  it('Tutor: rejeita CPF sem máscara; aceita o formato do seed e e-mail opcional', () => {
    const base = { nome: 'Ana Clara Lima', telefone: '(41) 98888-1111' };
    expect(() => Tutor.from({ ...base, cpf: '11122233344' })).toThrow(ValidationError);
    const tutor = Tutor.from({ ...base, cpf: '111.222.333-44' });
    expect(tutor.email).toBeNull();
    expect(() => Tutor.from({ ...base, cpf: '111.222.333-44', email: 'sem-arroba' })).toThrow(ValidationError);
  });

  it('Veterinario: CRMV precisa seguir o formato CRMV-UF 0000', () => {
    const base = { nome: 'Dr. Rafael Moreira', especialidade_id: ID_A };
    expect(() => Veterinario.from({ ...base, crmv: '1234' })).toThrow(ValidationError);
    expect(Veterinario.from({ ...base, crmv: 'CRMV-PR 1234' }).crmv).toBe('CRMV-PR 1234');
  });

  it('Pet: rejeita data de nascimento no futuro', () => {
    const body = { nome: 'Thor', raca_id: ID_RACA, peso: 30.5 };
    expect(() => Pet.from({ ...body, data_nascimento: '2999-01-01' })).toThrow(ValidationError);
    expect(Pet.from({ ...body, data_nascimento: '2020-05-10' }).dataNascimento).toBe('2020-05-10');
  });

  it('Pet: peso deve ser positivo e caber em DECIMAL(5,2)', () => {
    const body = { nome: 'Thor', raca_id: ID_RACA, data_nascimento: '2020-05-10' };
    expect(() => Pet.from({ ...body, peso: 0 })).toThrow(ValidationError);
    expect(() => Pet.from({ ...body, peso: 1000 })).toThrow(ValidationError);
    expect(() => Pet.from({ ...body, peso: '30' })).toThrow(ValidationError);
  });

  it('Consulta: normaliza data/hora para o formato DATETIME do MySQL', () => {
    const consulta = Consulta.from({
      pet_id: ID_A,
      veterinario_id: ID_B,
      data_hora: '2026-01-10T09:00',
      queixa_principal: 'Apatia',
    });
    expect(consulta.dataHora).toBe('2026-01-10 09:00:00');
    expect(consulta.diagnostico).toBeNull();
  });

  it('Pet com tutores: exige exatamente um responsável financeiro e sem repetição (regra 1)', () => {
    expect(() => parseListaDeTutores([])).toThrow(ValidationError);
    expect(() => parseListaDeTutores([{ tutor_id: ID_A, responsavel_financeiro: false }])).toThrow(ValidationError);
    expect(() =>
      parseListaDeTutores([
        { tutor_id: ID_A, responsavel_financeiro: true },
        { tutor_id: ID_B, responsavel_financeiro: true },
      ]),
    ).toThrow(ValidationError);
    expect(() =>
      parseListaDeTutores([
        { tutor_id: ID_A, responsavel_financeiro: true },
        { tutor_id: ID_A, responsavel_financeiro: false },
      ]),
    ).toThrow(ValidationError);
    expect(parseListaDeTutores([{ tutor_id: ID_A, responsavel_financeiro: true }])).toHaveLength(1);
  });

  it('requireUuid: recusa texto que não é UUID', () => {
    expect(() => requireUuid('123', 'id')).toThrow(ValidationError);
    expect(requireUuid(ID_A, 'id')).toBe(ID_A);
  });
});
