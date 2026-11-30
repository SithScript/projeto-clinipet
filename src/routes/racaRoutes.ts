import { RacaController } from '../controller/RacaController.js';
import { crudRoutes } from './crudRoutes.js';

export default crudRoutes(new RacaController());
