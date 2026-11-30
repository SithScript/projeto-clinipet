import type { RowDataPacket } from 'mysql2/promise';
import { Consulta, type ConsultaRow } from '../models/Consulta.js';
import { BaseRepository } from './BaseRepository.js';

export class ConsultaRepository extends BaseRepository<Consulta> {
  protected readonly table = 'consultas';
  protected readonly orderBy = 'data_hora';
  protected override readonly filterColumns = ['pet_id', 'veterinario_id'];
  protected override readonly searchColumns = ['queixa_principal', 'diagnostico'];

  protected fromRow(row: RowDataPacket): Consulta {
    return Consulta.restore(row as unknown as ConsultaRow);
  }
}
