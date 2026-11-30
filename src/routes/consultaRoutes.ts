import { ConsultaController } from '../controller/ConsultaController.js';
import { crudRoutes } from './crudRoutes.js';

export default crudRoutes(new ConsultaController());
