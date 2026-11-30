import { Raca } from '../models/Raca.js';
import { RacaRepository } from '../repository/RacaRepository.js';
import { CrudController } from './CrudController.js';

export class RacaController extends CrudController<Raca> {
  constructor() {
    super(new RacaRepository(), (input, id) => Raca.from(input, id), 'Raça');
  }
}
