import { Router } from 'express';
import type { RequestHandler } from 'express';

interface CrudHandlers {
  getAll: RequestHandler;
  getById: RequestHandler;
  search: RequestHandler;
  create: RequestHandler;
  update: RequestHandler;
  remove: RequestHandler;
}

/** GET /, GET /search/:keyword, GET /:id, POST /, PUT /:id, DELETE /:id */
export function crudRoutes(controller: CrudHandlers): Router {
  const router = Router();
  router.get('/', controller.getAll);
  router.get('/search/:keyword', controller.search); // antes de /:id
  router.get('/:id', controller.getById);
  router.post('/', controller.create);
  router.put('/:id', controller.update);
  router.delete('/:id', controller.remove);
  return router;
}
