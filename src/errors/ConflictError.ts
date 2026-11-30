import { AppError } from './AppError.js';

/** 409 - conflito com o estado atual dos dados (duplicidade, vínculos, regra de negócio). */
export class ConflictError extends AppError {
  constructor(message: string) {
    super(message, 409);
  }
}
