import { randomUUID } from 'node:crypto';
import { asRecord, requireText } from './validators.js';

export interface EspecialidadeRow {
  id: string;
  nome: string;
}

export class Especialidade {
  private readonly _id: string;
  private _nome: string;

  private constructor(row: EspecialidadeRow) {
    this._id = row.id;
    this._nome = row.nome;
  }

  /** Cria a partir da entrada da API, validando todos os campos. */
  static from(input: unknown, id: string = randomUUID()): Especialidade {
    const body = asRecord(input);
    const entity = new Especialidade({ id, nome: '' });
    entity.nome = body['nome'];
    return entity;
  }

  /** Restaura uma linha do banco (já validada pelo próprio banco). */
  static restore(row: EspecialidadeRow): Especialidade {
    return new Especialidade(row);
  }

  get id(): string {
    return this._id;
  }
  get nome(): string {
    return this._nome;
  }
  set nome(value: unknown) {
    this._nome = requireText(value, 'nome', 100);
  }

  toJSON(): EspecialidadeRow {
    return { id: this._id, nome: this._nome };
  }
}
