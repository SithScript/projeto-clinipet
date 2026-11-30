import type { RowDataPacket } from 'mysql2/promise';
import { pool } from '../config/database.js';
import { Tutor, type TutorRow } from '../models/Tutor.js';
import { BaseRepository } from './BaseRepository.js';

export class TutorRepository extends BaseRepository<Tutor> {
  protected readonly table = 'tutores';
  protected readonly orderBy = 'nome';
  protected override readonly searchColumns = ['nome', 'cpf', 'email'];

  protected fromRow(row: RowDataPacket): Tutor {
    return Tutor.restore(row as unknown as TutorRow);
  }

  /** Em quantos pets este tutor é o responsável financeiro. */
  async countResponsavelDePets(tutorId: string): Promise<number> {
    const [rows] = await pool.query<RowDataPacket[]>(
      'SELECT COUNT(*) AS total FROM pet_tutores WHERE tutor_id = ? AND responsavel_financeiro = 1',
      [tutorId],
    );
    return Number(rows[0]?.['total'] ?? 0);
  }
}
