import type { Request, Response } from 'express';
import { NotFoundError } from '../errors/NotFoundError.js';
import { requireText, requireUuid } from '../models/validators.js';
import type { BaseRepository } from '../repository/BaseRepository.js';

export interface CrudEntity {
  readonly id: string;
  toJSON(): object;
}

function stringQuery(query: Request['query']): Record<string, string> {
  const result: Record<string, string> = {};
  for (const [key, value] of Object.entries(query)) {
    if (typeof value === 'string') result[key] = value;
  }
  return result;
}

/**
 * CRUD completo (GET todos, GET por id, POST, PUT, DELETE + pesquisa por palavra-chave).
 * Os controllers de cada entidade herdam daqui e só informam repository, model e rótulo.
 */
export class CrudController<T extends CrudEntity, R extends BaseRepository<T> = BaseRepository<T>> {
  constructor(
    protected readonly repository: R,
    protected readonly build: (input: unknown, id?: string) => T,
    protected readonly label: string,
  ) {}

  getAll = async (req: Request, res: Response): Promise<void> => {
    res.status(200).json(await this.repository.findAll(stringQuery(req.query)));
  };

  getById = async (req: Request, res: Response): Promise<void> => {
    const id = requireUuid(req.params['id'], 'id');
    const entity = await this.repository.findById(id);
    if (!entity) throw new NotFoundError(`${this.label} não encontrado(a)`);
    res.status(200).json(entity);
  };

  search = async (req: Request, res: Response): Promise<void> => {
    const keyword = requireText(req.params['keyword'], 'keyword', 100);
    res.status(200).json(await this.repository.search(keyword));
  };

  create = async (req: Request, res: Response): Promise<void> => {
    const entity = this.build(req.body);
    await this.repository.insert(entity);
    res.status(201).json(entity);
  };

  update = async (req: Request, res: Response): Promise<void> => {
    const id = requireUuid(req.params['id'], 'id');
    if (!(await this.repository.findById(id))) throw new NotFoundError(`${this.label} não encontrado(a)`);
    const entity = this.build(req.body, id); // PUT substitui: todos os campos obrigatórios são revalidados
    await this.repository.update(entity);
    res.status(200).json(entity);
  };

  remove = async (req: Request, res: Response): Promise<void> => {
    const id = requireUuid(req.params['id'], 'id');
    if (!(await this.repository.delete(id))) throw new NotFoundError(`${this.label} não encontrado(a)`);
    res.status(200).json({ message: `${this.label} removido(a) com sucesso` });
  };
}
