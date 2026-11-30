import { randomUUID } from 'node:crypto';
import { asRecord, requirePattern, requireText, requireUuid } from './validators.js';

export interface VeterinarioRow {
  id: string;
  nome: string;
  crmv: string;
  especialidade_id: string;
}

export class Veterinario {
  private readonly _id: string;
  private _nome: string;
  private _crmv: string;
  private _especialidadeId: string;

  private constructor(row: VeterinarioRow) {
    this._id = row.id;
    this._nome = row.nome;
    this._crmv = row.crmv;
    this._especialidadeId = row.especialidade_id;
  }

  static from(input: unknown, id: string = randomUUID()): Veterinario {
    const body = asRecord(input);
    const entity = new Veterinario({ id, nome: '', crmv: '', especialidade_id: '' });
    entity.nome = body['nome'];
    entity.crmv = body['crmv'];
    entity.especialidadeId = body['especialidade_id'];
    return entity;
  }

  static restore(row: VeterinarioRow): Veterinario {
    return new Veterinario(row);
  }

  get id(): string {
    return this._id;
  }
  get nome(): string {
    return this._nome;
  }
  set nome(value: unknown) {
    this._nome = requireText(value, 'nome', 150);
  }
  get crmv(): string {
    return this._crmv;
  }
  set crmv(value: unknown) {
    this._crmv = requirePattern(value, 'crmv', /^CRMV-[A-Z]{2} \d{1,6}$/, 'Formato esperado: CRMV-UF 0000');
  }
  get especialidadeId(): string {
    return this._especialidadeId;
  }
  set especialidadeId(value: unknown) {
    this._especialidadeId = requireUuid(value, 'especialidade_id');
  }

  toJSON(): VeterinarioRow {
    return {
      id: this._id,
      nome: this._nome,
      crmv: this._crmv,
      especialidade_id: this._especialidadeId,
    };
  }
}
