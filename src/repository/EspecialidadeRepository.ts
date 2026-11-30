import type { RowDataPacket } from 'mysql2/promise';
import { Especialidade, type EspecialidadeRow } from '../models/Especialidade.js';
import { BaseRepository } from './BaseRepository.js';

export class EspecialidadeRepository extends BaseRepository<Especialidade> {
  protected readonly table = 'especialidades';
  protected readonly orderBy = 'nome';
  protected override readonly searchColumns = ['nome'];

  protected fromRow(row: RowDataPacket): Especialidade {
    return Especialidade.restore(row as unknown as EspecialidadeRow);
  }
}
