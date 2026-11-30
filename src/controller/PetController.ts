import type { Request, Response } from 'express';
import { Pet } from '../models/Pet.js';
import { parseListaDeTutores } from '../models/PetTutor.js';
import { asRecord } from '../models/validators.js';
import { PetRepository } from '../repository/PetRepository.js';
import { CrudController } from './CrudController.js';

export class PetController extends CrudController<Pet, PetRepository> {
  constructor() {
    super(new PetRepository(), (input, id) => Pet.from(input, id), 'Pet');
  }

  /** Regra 1: o pet nasce com seus tutores (um deles responsável financeiro), em uma transação. */
  override create = async (req: Request, res: Response): Promise<void> => {
    const body = asRecord(req.body);
    const pet = Pet.from(body);
    const tutores = parseListaDeTutores(body['tutores']);
    await this.repository.insertWithTutores(pet, tutores);
    res.status(201).json({ ...pet.toJSON(), tutores });
  };
}
