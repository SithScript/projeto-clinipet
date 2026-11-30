import { Consulta } from '../models/Consulta.js';
import { ConsultaRepository } from '../repository/ConsultaRepository.js';
import { CrudController } from './CrudController.js';

export class ConsultaController extends CrudController<Consulta> {
  constructor() {
    super(new ConsultaRepository(), (input, id) => Consulta.from(input, id), 'Consulta');
  }
}
