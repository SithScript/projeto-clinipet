import { EspecieController } from '../controller/EspecieController.js';
import { crudRoutes } from './crudRoutes.js';

export default crudRoutes(new EspecieController());
