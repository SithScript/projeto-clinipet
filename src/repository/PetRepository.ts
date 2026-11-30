import type { RowDataPacket } from 'mysql2/promise';
import { withTransaction } from '../config/database.js';
import { Pet, type PetRow } from '../models/Pet.js';
import type { TutorVinculo } from '../models/PetTutor.js';
import { BaseRepository } from './BaseRepository.js';

export class PetRepository extends BaseRepository<Pet> {
  protected readonly table = 'pets';
  protected readonly orderBy = 'nome';
  protected override readonly filterColumns = ['raca_id'];
  protected override readonly searchColumns = ['nome'];

  protected fromRow(row: RowDataPacket): Pet {
    return Pet.restore(row as unknown as PetRow);
  }

  /** Grava o pet e seus tutores na mesma transação: ou entra tudo, ou nada. */
  async insertWithTutores(pet: Pet, vinculos: TutorVinculo[]): Promise<void> {
    await withTransaction(async (conn) => {
      await conn.query('INSERT INTO ?? SET ?', [this.table, pet.toJSON()]);
      for (const vinculo of vinculos) {
        await conn.query('INSERT INTO pet_tutores SET ?', [
          {
            pet_id: pet.id,
            tutor_id: vinculo.tutor_id,
            responsavel_financeiro: vinculo.responsavel_financeiro,
          },
        ]);
      }
    });
  }
}
