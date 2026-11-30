import type { RowDataPacket } from 'mysql2/promise';
import { Especie, type EspecieRow } from '../models/Especie.js';
import { BaseRepository } from './BaseRepository.js';

export class EspecieRepository extends BaseRepository<Especie> {
  protected readonly table = 'especies';
  protected readonly orderBy = 'nome';
  protected override readonly searchColumns = ['nome'];

  protected fromRow(row: RowDataPacket): Especie {
    return Especie.restore(row as unknown as EspecieRow);
  }
}
