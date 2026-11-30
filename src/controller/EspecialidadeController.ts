import { Especialidade } from '../models/Especialidade.js';
import { EspecialidadeRepository } from '../repository/EspecialidadeRepository.js';
import { CrudController } from './CrudController.js';

export class EspecialidadeController extends CrudController<Especialidade> {
  constructor() {
    super(new EspecialidadeRepository(), (input, id) => Especialidade.from(input, id), 'Especialidade');
  }
}
