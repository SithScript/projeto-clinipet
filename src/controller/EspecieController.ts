import { Especie } from '../models/Especie.js';
import { EspecieRepository } from '../repository/EspecieRepository.js';
import { CrudController } from './CrudController.js';

export class EspecieController extends CrudController<Especie> {
  constructor() {
    super(new EspecieRepository(), (input, id) => Especie.from(input, id), 'Espécie');
  }
}
