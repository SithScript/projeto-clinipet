import { randomUUID } from 'node:crypto';
import { asRecord, requireText, requireUuid } from './validators.js';

export interface RacaRow {
  id: string;
  nome: string;
  especie_id: string;
}

export class Raca {
  private readonly _id: string;
  private _nome: string;
  private _especieId: string;

  private constructor(row: RacaRow) {
    this._id = row.id;
    this._nome = row.nome;
    this._especieId = row.especie_id;
  }

  static from(input: unknown, id: string = randomUUID()): Raca {
    const body = asRecord(input);
    const entity = new Raca({ id, nome: '', especie_id: '' });
    entity.nome = body['nome'];
    entity.especieId = body['especie_id'];
    return entity;
  }

  static restore(row: RacaRow): Raca {
    return new Raca(row);
  }

  get id(): string {
    return this._id;
  }
  get nome(): string {
    return this._nome;
  }
  set nome(value: unknown) {
    this._nome = requireText(value, 'nome', 50);
  }
  get especieId(): string {
    return this._especieId;
  }
  set especieId(value: unknown) {
    this._especieId = requireUuid(value, 'especie_id');
  }

  toJSON(): RacaRow {
    return { id: this._id, nome: this._nome, especie_id: this._especieId };
  }
}
