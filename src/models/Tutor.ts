import { randomUUID } from 'node:crypto';
import { asRecord, optionalEmail, requirePattern, requireText } from './validators.js';

export interface TutorRow {
  id: string;
  nome: string;
  cpf: string;
  telefone: string;
  email: string | null;
}

export class Tutor {
  private readonly _id: string;
  private _nome: string;
  private _cpf: string;
  private _telefone: string;
  private _email: string | null;

  private constructor(row: TutorRow) {
    this._id = row.id;
    this._nome = row.nome;
    this._cpf = row.cpf;
    this._telefone = row.telefone;
    this._email = row.email;
  }

  static from(input: unknown, id: string = randomUUID()): Tutor {
    const body = asRecord(input);
    const entity = new Tutor({ id, nome: '', cpf: '', telefone: '', email: null });
    entity.nome = body['nome'];
    entity.cpf = body['cpf'];
    entity.telefone = body['telefone'];
    entity.email = body['email'];
    return entity;
  }

  static restore(row: TutorRow): Tutor {
    return new Tutor(row);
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
  get cpf(): string {
    return this._cpf;
  }
  set cpf(value: unknown) {
    this._cpf = requirePattern(value, 'cpf', /^\d{3}\.\d{3}\.\d{3}-\d{2}$/, 'Formato esperado: 000.000.000-00');
  }
  get telefone(): string {
    return this._telefone;
  }
  set telefone(value: unknown) {
    this._telefone = requirePattern(value, 'telefone', /^\(\d{2}\) \d{4,5}-\d{4}$/, 'Formato esperado: (00) 00000-0000');
  }
  get email(): string | null {
    return this._email;
  }
  set email(value: unknown) {
    this._email = optionalEmail(value, 'email');
  }

  toJSON(): TutorRow {
    return {
      id: this._id,
      nome: this._nome,
      cpf: this._cpf,
      telefone: this._telefone,
      email: this._email,
    };
  }
}
