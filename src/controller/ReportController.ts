import type { Request, Response } from 'express';
import { ValidationError } from '../errors/ValidationError.js';
import { requireUuid } from '../models/validators.js';
import { ReportRepository } from '../repository/ReportRepository.js';

export class ReportController {
  private readonly repository = new ReportRepository();

  historicoPets = async (req: Request, res: Response): Promise<void> => {
    const raw = req.query['pet_id'];
    const petId = typeof raw === 'string' && raw !== '' ? requireUuid(raw, 'pet_id') : undefined;
    res.status(200).json(await this.repository.historicoPets(petId));
  };

  faturamentoVeterinarios = async (_req: Request, res: Response): Promise<void> => {
    res.status(200).json(await this.repository.faturamentoVeterinarios());
  };

  faturamentoEspecialidades = async (_req: Request, res: Response): Promise<void> => {
    res.status(200).json(await this.repository.faturamentoEspecialidades());
  };

  vacinasProximas = async (_req: Request, res: Response): Promise<void> => {
    res.status(200).json(await this.repository.vacinasProximas());
  };

  procedimentosMaisRealizados = async (_req: Request, res: Response): Promise<void> => {
    res.status(200).json(await this.repository.procedimentosMaisRealizados());
  };

  atendimentosPorRaca = async (req: Request, res: Response): Promise<void> => {
    const raw = req.query['minimo'];
    const minimo = raw === undefined ? 2 : Number(raw);
    if (typeof raw === 'object' || !Number.isInteger(minimo) || minimo < 0) {
      throw new ValidationError('minimo deve ser um inteiro maior ou igual a zero');
    }
    res.status(200).json(await this.repository.atendimentosPorRaca(minimo));
  };

  maioresGastosTutores = async (_req: Request, res: Response): Promise<void> => {
    res.status(200).json(await this.repository.maioresGastosTutores());
  };

  estoqueAlertas = async (_req: Request, res: Response): Promise<void> => {
    res.status(200).json(await this.repository.medicamentosEmAlerta());
  };

  estoqueBaixo = async (_req: Request, res: Response): Promise<void> => {
    res.status(200).json(await this.repository.estoqueBaixo());
  };

  estoqueAbaixoMinimo = async (_req: Request, res: Response): Promise<void> => {
    res.status(200).json(await this.repository.estoqueAbaixoMinimo());
  };

  estoqueVencidos = async (_req: Request, res: Response): Promise<void> => {
    res.status(200).json(await this.repository.estoqueVencidos());
  };
}
