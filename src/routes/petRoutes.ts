import { Router } from 'express';
import { PetController } from '../controller/PetController.js';
import { PetTutorController } from '../controller/PetTutorController.js';
import { crudRoutes } from './crudRoutes.js';

const router = Router();
const tutores = new PetTutorController();

router.use('/', crudRoutes(new PetController()));

// Tabela associativa N:N pet <-> tutor
router.get('/:petId/tutores', tutores.list);
router.post('/:petId/tutores', tutores.add);
router.put('/:petId/tutores/:tutorId', tutores.setResponsavel);
router.delete('/:petId/tutores/:tutorId', tutores.remove);

export default router;
