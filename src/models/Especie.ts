import { randomUUID } from 'node:crypto';
import { asRecord, requireText } from './validators.js';

export interface EspecieRow {
  id: string;
  nome: string;
}

export class Especie {
  private readonly _id: string;
  private _nome: string;

  private constructor(row: EspecieRow) {
    this._id = row.id;
    this._nome = row.nome;
  }

  static from(input: unknown, id: string = randomUUID()): Especie {
    const body = asRecord(input);
    const entity = new Especie({ id, nome: '' });
    entity.nome = body['nome'];
    return entity;
  }

  static restore(row: EspecieRow): Especie {
    return new Especie(row);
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

  toJSON(): EspecieRow {
    return { id: this._id, nome: this._nome };
  }
}
