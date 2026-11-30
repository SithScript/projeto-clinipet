import { Router } from 'express';
import { ReportController } from '../controller/ReportController.js';

const router = Router();
const c = new ReportController();

router.get('/historico-pets', c.historicoPets);
router.get('/faturamento-veterinarios', c.faturamentoVeterinarios);
router.get('/faturamento-especialidades', c.faturamentoEspecialidades);
router.get('/vacinas-proximas', c.vacinasProximas);
router.get('/procedimentos-mais-realizados', c.procedimentosMaisRealizados);
router.get('/atendimentos-por-raca', c.atendimentosPorRaca);
router.get('/maiores-gastos-tutores', c.maioresGastosTutores);
router.get('/estoque-alertas', c.estoqueAlertas);
router.get('/estoque-baixo', c.estoqueBaixo);
router.get('/estoque-abaixo-minimo', c.estoqueAbaixoMinimo);
router.get('/estoque-vencidos', c.estoqueVencidos);

export default router;
