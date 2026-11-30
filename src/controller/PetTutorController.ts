import type { Request, Response } from 'express';
import { parseNovoVinculo, parseResponsavel } from '../models/PetTutor.js';
import { requireUuid } from '../models/validators.js';
import { PetTutorRepository } from '../repository/PetTutorRepository.js';

export class PetTutorController {
  private readonly repository = new PetTutorRepository();

  list = async (req: Request, res: Response): Promise<void> => {
    const petId = requireUuid(req.params['petId'], 'petId');
    res.status(200).json(await this.repository.listByPet(petId));
  };

  add = async (req: Request, res: Response): Promise<void> => {
    const petId = requireUuid(req.params['petId'], 'petId');
    const vinculo = parseNovoVinculo(req.body);
    const responsavel = await this.repository.add(petId, vinculo.tutor_id, vinculo.responsavel_financeiro);
    res.status(201).json({ pet_id: petId, tutor_id: vinculo.tutor_id, responsavel_financeiro: responsavel });
  };

  setResponsavel = async (req: Request, res: Response): Promise<void> => {
    const petId = requireUuid(req.params['petId'], 'petId');
    const tutorId = requireUuid(req.params['tutorId'], 'tutorId');
    const responsavel = parseResponsavel(req.body);
    await this.repository.setResponsavel(petId, tutorId, responsavel);
    res.status(200).json({ pet_id: petId, tutor_id: tutorId, responsavel_financeiro: responsavel });
  };

  remove = async (req: Request, res: Response): Promise<void> => {
    const petId = requireUuid(req.params['petId'], 'petId');
    const tutorId = requireUuid(req.params['tutorId'], 'tutorId');
    await this.repository.remove(petId, tutorId);
    res.status(200).json({ message: 'Tutor desvinculado do pet com sucesso' });
  };
}
