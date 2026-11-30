import { AppError } from './AppError.js';

/** 404 - recurso não encontrado. */
export class NotFoundError extends AppError {
  constructor(message: string) {
    super(message, 404);
  }
}
