import { randomUUID } from 'node:crypto';
import { asRecord, requireDate, requireNumber, requireText, requireUuid } from './validators.js';

export interface PetRow {
  id: string;
  nome: string;
  raca_id: string;
  data_nascimento: string;
  peso: number;
}

export class Pet {
  private readonly _id: string;
  private _nome: string;
  private _racaId: string;
  private _dataNascimento: string;
  private _peso: number;

  private constructor(row: PetRow) {
    this._id = row.id;
    this._nome = row.nome;
    this._racaId = row.raca_id;
    this._dataNascimento = row.data_nascimento;
    this._peso = row.peso;
  }

  static from(input: unknown, id: string = randomUUID()): Pet {
    const body = asRecord(input);
    const entity = new Pet({ id, nome: '', raca_id: '', data_nascimento: '', peso: 0 });
    entity.nome = body['nome'];
    entity.racaId = body['raca_id'];
    entity.dataNascimento = body['data_nascimento'];
    entity.peso = body['peso'];
    return entity;
  }

  static restore(row: PetRow): Pet {
    return new Pet(row);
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
  get racaId(): string {
    return this._racaId;
  }
  set racaId(value: unknown) {
    this._racaId = requireUuid(value, 'raca_id');
  }
  get dataNascimento(): string {
    return this._dataNascimento;
  }
  set dataNascimento(value: unknown) {
    this._dataNascimento = requireDate(value, 'data_nascimento', true);
  }
  get peso(): number {
    return this._peso;
  }
  /** DECIMAL(5,2): positivo e até 999,99 kg. */
  set peso(value: unknown) {
    this._peso = Math.round(requireNumber(value, 'peso', { positive: true, max: 999.99 }) * 100) / 100;
  }

  toJSON(): PetRow {
    return {
      id: this._id,
      nome: this._nome,
      raca_id: this._racaId,
      data_nascimento: this._dataNascimento,
      peso: this._peso,
    };
  }
}
