import { VeterinarioController } from '../controller/VeterinarioController.js';
import { crudRoutes } from './crudRoutes.js';

export default crudRoutes(new VeterinarioController());
