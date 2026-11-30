import { TutorController } from '../controller/TutorController.js';
import { crudRoutes } from './crudRoutes.js';

export default crudRoutes(new TutorController());
