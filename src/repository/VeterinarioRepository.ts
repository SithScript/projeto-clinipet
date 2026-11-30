import type { RowDataPacket } from 'mysql2/promise';
import { Veterinario, type VeterinarioRow } from '../models/Veterinario.js';
import { BaseRepository } from './BaseRepository.js';

export class VeterinarioRepository extends BaseRepository<Veterinario> {
  protected readonly table = 'veterinarios';
  protected readonly orderBy = 'nome';
  protected override readonly filterColumns = ['especialidade_id'];
  protected override readonly searchColumns = ['nome', 'crmv'];

  protected fromRow(row: RowDataPacket): Veterinario {
    return Veterinario.restore(row as unknown as VeterinarioRow);
  }
}
