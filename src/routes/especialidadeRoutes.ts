import { EspecialidadeController } from '../controller/EspecialidadeController.js';
import { crudRoutes } from './crudRoutes.js';

export default crudRoutes(new EspecialidadeController());
