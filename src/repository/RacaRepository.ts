import type { RowDataPacket } from 'mysql2/promise';
import { Raca, type RacaRow } from '../models/Raca.js';
import { BaseRepository } from './BaseRepository.js';

export class RacaRepository extends BaseRepository<Raca> {
  protected readonly table = 'racas';
  protected readonly orderBy = 'nome';
  protected override readonly filterColumns = ['especie_id'];
  protected override readonly searchColumns = ['nome'];

  protected fromRow(row: RowDataPacket): Raca {
    return Raca.restore(row as unknown as RacaRow);
  }
}
