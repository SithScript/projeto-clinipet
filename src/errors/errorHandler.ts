import type { ErrorRequestHandler, RequestHandler } from 'express';
import { AppError } from './AppError.js';

interface MysqlLikeError {
  code?: string;
  sqlMessage?: string;
  type?: string;
}

export const notFoundHandler: RequestHandler = (_req, res) => {
  res.status(404).json({ error: 'Rota não encontrada' });
};

/** Traduz erros da aplicação e do MySQL (integridade referencial é do banco) em respostas HTTP. */
export const errorHandler: ErrorRequestHandler = (err: unknown, _req, res, _next) => {
  if (err instanceof AppError) {
    res.status(err.statusCode).json({ error: err.message });
    return;
  }

  const e = (typeof err === 'object' && err !== null ? err : {}) as MysqlLikeError;

  if (e.type === 'entity.parse.failed') {
    res.status(400).json({ error: 'JSON inválido no corpo da requisição' });
    return;
  }

  const constraint = /CONSTRAINT `([^`]+)`/.exec(e.sqlMessage ?? '')?.[1];

  switch (e.code) {
    case 'ER_DUP_ENTRY':
      res.status(409).json({ error: 'Registro duplicado: já existe um valor igual em um campo único' });
      return;
    case 'ER_NO_REFERENCED_ROW_2':
      res.status(400).json({
        error: `Referência inválida: o registro relacionado não existe${constraint ? ` (${constraint})` : ''}`,
      });
      return;
    case 'ER_CHECK_CONSTRAINT_VIOLATED':
    case 'ER_BAD_NULL_ERROR':
      res.status(400).json({ error: 'Valor inválido para um dos campos' });
      return;
    case 'ER_ROW_IS_REFERENCED_2':
      res.status(409).json({
        error: `Não é possível excluir: existem registros vinculados${constraint ? ` (${constraint})` : ''}`,
      });
      return;
  }

  console.error(err);
  res.status(500).json({ error: 'Erro interno do servidor' });
};
