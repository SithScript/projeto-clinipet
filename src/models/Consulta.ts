import { randomUUID } from 'node:crypto';
import {
  asRecord,
  optionalText,
  requireDateTime,
  requireText,
  requireUuid,
} from './validators.js';

export interface ConsultaRow {
  id: string;
  pet_id: string;
  veterinario_id: string;
  data_hora: string;
  queixa_principal: string;
  diagnostico: string | null;
}

export class Consulta {
  private readonly _id: string;
  private _petId: string;
  private _veterinarioId: string;
  private _dataHora: string;
  private _queixaPrincipal: string;
  private _diagnostico: string | null;

  private constructor(row: ConsultaRow) {
    this._id = row.id;
    this._petId = row.pet_id;
    this._veterinarioId = row.veterinario_id;
    this._dataHora = row.data_hora;
    this._queixaPrincipal = row.queixa_principal;
    this._diagnostico = row.diagnostico;
  }

  static from(input: unknown, id: string = randomUUID()): Consulta {
    const body = asRecord(input);
    const entity = new Consulta({
      id,
      pet_id: '',
      veterinario_id: '',
      data_hora: '',
      queixa_principal: '',
      diagnostico: null,
    });
    entity.petId = body['pet_id'];
    entity.veterinarioId = body['veterinario_id'];
    entity.dataHora = body['data_hora'];
    entity.queixaPrincipal = body['queixa_principal'];
    entity.diagnostico = body['diagnostico'];
    return entity;
  }

  static restore(row: ConsultaRow): Consulta {
    return new Consulta(row);
  }

  get id(): string {
    return this._id;
  }
  get petId(): string {
    return this._petId;
  }
  set petId(value: unknown) {
    this._petId = requireUuid(value, 'pet_id');
  }
  get veterinarioId(): string {
    return this._veterinarioId;
  }
  set veterinarioId(value: unknown) {
    this._veterinarioId = requireUuid(value, 'veterinario_id');
  }
  get dataHora(): string {
    return this._dataHora;
  }
  set dataHora(value: unknown) {
    this._dataHora = requireDateTime(value, 'data_hora');
  }
  get queixaPrincipal(): string {
    return this._queixaPrincipal;
  }
  set queixaPrincipal(value: unknown) {
    this._queixaPrincipal = requireText(value, 'queixa_principal', 5000);
  }
  get diagnostico(): string | null {
    return this._diagnostico;
  }
  set diagnostico(value: unknown) {
    this._diagnostico = optionalText(value, 'diagnostico', 5000);
  }

  toJSON(): ConsultaRow {
    return {
      id: this._id,
      pet_id: this._petId,
      veterinario_id: this._veterinarioId,
      data_hora: this._dataHora,
      queixa_principal: this._queixaPrincipal,
      diagnostico: this._diagnostico,
    };
  }
}
