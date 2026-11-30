import { AppError } from './AppError.js';

/** 400 - dados ausentes ou inválidos. */
export class ValidationError extends AppError {
  constructor(message: string) {
    super(message, 400);
  }
}
