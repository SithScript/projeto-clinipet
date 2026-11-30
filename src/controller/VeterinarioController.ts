import { Veterinario } from '../models/Veterinario.js';
import { VeterinarioRepository } from '../repository/VeterinarioRepository.js';
import { CrudController } from './CrudController.js';

export class VeterinarioController extends CrudController<Veterinario> {
  constructor() {
    super(new VeterinarioRepository(), (input, id) => Veterinario.from(input, id), 'Veterinário');
  }
}
