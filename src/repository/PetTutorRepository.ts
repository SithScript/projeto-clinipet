import type { ResultSetHeader, RowDataPacket } from 'mysql2/promise';
import { pool, withTransaction } from '../config/database.js';
import type { DbConnection } from '../config/dbTypes.js';
import { ConflictError } from '../errors/ConflictError.js';
import { NotFoundError } from '../errors/NotFoundError.js';

export interface TutorDoPet {
  id: string;
  nome: string;
  cpf: string;
  telefone: string;
  email: string | null;
  responsavel_financeiro: boolean;
}

/** Tabela associativa N:N pet_tutores (regra 1: >= 1 tutor, exatamente 1 responsável financeiro). */
export class PetTutorRepository {
  async listByPet(petId: string): Promise<TutorDoPet[]> {
    const [pets] = await pool.query<RowDataPacket[]>('SELECT id FROM pets WHERE id = ?', [petId]);
    if (!pets[0]) throw new NotFoundError('Pet não encontrado');
    const [rows] = await pool.query<RowDataPacket[]>(
      `SELECT t.id, t.nome, t.cpf, t.telefone, t.email, pt.responsavel_financeiro
         FROM pet_tutores pt
         JOIN tutores t ON t.id = pt.tutor_id
        WHERE pt.pet_id = ?
        ORDER BY pt.responsavel_financeiro DESC, t.nome`,
      [petId],
    );
    return rows.map((r) => ({
      ...(r as unknown as TutorDoPet),
      responsavel_financeiro: Boolean(r['responsavel_financeiro']),
    }));
  }

  /** @returns se o tutor entrou como responsável financeiro (o primeiro tutor sempre entra). */
  async add(petId: string, tutorId: string, responsavel: boolean): Promise<boolean> {
    return withTransaction(async (conn) => {
      await this.lockPet(conn, petId);
      const total = await this.countTutores(conn, petId);
      const isResponsavel = total === 0 ? true : responsavel;
      if (isResponsavel) {
        await conn.query('UPDATE pet_tutores SET responsavel_financeiro = 0 WHERE pet_id = ?', [petId]);
      }
      await conn.query('INSERT INTO pet_tutores SET ?', [
        { pet_id: petId, tutor_id: tutorId, responsavel_financeiro: isResponsavel },
      ]);
      return isResponsavel;
    });
  }

  async setResponsavel(petId: string, tutorId: string, responsavel: boolean): Promise<void> {
    await withTransaction(async (conn) => {
      await this.lockPet(conn, petId);
      const atual = await this.findVinculo(conn, petId, tutorId);
      if (!responsavel) {
        if (atual) {
          throw new ConflictError(
            'O pet precisa de um responsável financeiro: defina outro tutor como responsável',
          );
        }
        return;
      }
      await conn.query('UPDATE pet_tutores SET responsavel_financeiro = 0 WHERE pet_id = ?', [petId]);
      await conn.query('UPDATE pet_tutores SET responsavel_financeiro = 1 WHERE pet_id = ? AND tutor_id = ?', [
        petId,
        tutorId,
      ]);
    });
  }

  async remove(petId: string, tutorId: string): Promise<void> {
    await withTransaction(async (conn) => {
      await this.lockPet(conn, petId);
      const eraResponsavel = await this.findVinculo(conn, petId, tutorId);
      if ((await this.countTutores(conn, petId)) === 1) {
        throw new ConflictError('O pet precisa ter ao menos um tutor');
      }
      if (eraResponsavel) {
        throw new ConflictError('Transfira a responsabilidade financeira para outro tutor antes de removê-lo');
      }
      await conn.query<ResultSetHeader>('DELETE FROM pet_tutores WHERE pet_id = ? AND tutor_id = ?', [
        petId,
        tutorId,
      ]);
    });
  }

  private async lockPet(conn: DbConnection, petId: string): Promise<void> {
    const [rows] = await conn.query<RowDataPacket[]>('SELECT id FROM pets WHERE id = ? FOR UPDATE', [petId]);
    if (!rows[0]) throw new NotFoundError('Pet não encontrado');
  }

  private async countTutores(conn: DbConnection, petId: string): Promise<number> {
    const [rows] = await conn.query<RowDataPacket[]>(
      'SELECT COUNT(*) AS total FROM pet_tutores WHERE pet_id = ?',
      [petId],
    );
    return Number(rows[0]?.['total'] ?? 0);
  }

  /** @returns se é responsável financeiro; lança 404 se o tutor não está vinculado ao pet. */
  private async findVinculo(conn: DbConnection, petId: string, tutorId: string): Promise<boolean> {
    const [rows] = await conn.query<RowDataPacket[]>(
      'SELECT responsavel_financeiro FROM pet_tutores WHERE pet_id = ? AND tutor_id = ?',
      [petId, tutorId],
    );
    const vinculo = rows[0];
    if (!vinculo) throw new NotFoundError('Este tutor não está vinculado ao pet');
    return Boolean(vinculo['responsavel_financeiro']);
  }
}
