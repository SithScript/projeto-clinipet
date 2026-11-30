import type { Request, Response } from 'express';
import { ConflictError } from '../errors/ConflictError.js';
import { NotFoundError } from '../errors/NotFoundError.js';
import { Tutor } from '../models/Tutor.js';
import { requireUuid } from '../models/validators.js';
import { TutorRepository } from '../repository/TutorRepository.js';
import { CrudController } from './CrudController.js';

export class TutorController extends CrudController<Tutor, TutorRepository> {
  constructor() {
    super(new TutorRepository(), (input, id) => Tutor.from(input, id), 'Tutor');
  }

  /** Regra 1: tutor que é responsável financeiro de algum pet não pode ser excluído. */
  override remove = async (req: Request, res: Response): Promise<void> => {
    const id = requireUuid(req.params['id'], 'id');
    const total = await this.repository.countResponsavelDePets(id);
    if (total > 0) {
      throw new ConflictError(
        `Tutor é responsável financeiro de ${total} pet(s); transfira a responsabilidade antes de excluir`,
      );
    }
    if (!(await this.repository.delete(id))) throw new NotFoundError(`${this.label} não encontrado(a)`);
    res.status(200).json({ message: `${this.label} removido(a) com sucesso` });
  };
}
