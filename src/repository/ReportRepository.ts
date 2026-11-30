import type { RowDataPacket } from 'mysql2/promise';
import { pool } from '../config/database.js';

/**
 * Consultas analíticas do banco (database/4_Consultas_avancadas.sql).
 * O SQL calcula tudo; a API apenas repassa o resultado.
 */
export class ReportRepository {
  private async run(sql: string, params: unknown[] = []): Promise<RowDataPacket[]> {
    const [rows] = await pool.query<RowDataPacket[]>(sql, params);
    return rows;
  }

  // Pergunta 1 - histórico completo (view vw_historico_atendimentos_pets)
  historicoPets(petId?: string) {
    return petId
      ? this.run('SELECT * FROM vw_historico_atendimentos_pets WHERE Pet_ID = ? ORDER BY Data_Hora DESC', [petId])
      : this.run('SELECT * FROM vw_historico_atendimentos_pets ORDER BY Data_Hora DESC');
  }

  // Pergunta 2 - faturamento por veterinário e especialidade
  faturamentoVeterinarios() {
    return this.run(
      `SELECT veterinarios.nome AS Veterinario_Nome,
              especialidades.nome AS Especialidade_Nome,
              SUM(contas.valor_total) AS Faturamento_Total
         FROM consultas
        INNER JOIN veterinarios ON consultas.veterinario_id = veterinarios.id
        INNER JOIN especialidades ON veterinarios.especialidade_id = especialidades.id
        INNER JOIN contas ON consultas.id = contas.consulta_id
        GROUP BY veterinarios.id, veterinarios.nome, especialidades.nome
        ORDER BY Faturamento_Total DESC`,
    );
  }

  // Pergunta 2 (continuação) - faturamento por especialidade
  faturamentoEspecialidades() {
    return this.run(
      `SELECT especialidades.nome AS Especialidade_Nome,
              COUNT(DISTINCT veterinarios.id) AS Total_Veterinarios,
              COUNT(contas.id) AS Total_Contas,
              SUM(contas.valor_total) AS Faturamento_Total
         FROM consultas
        INNER JOIN veterinarios ON consultas.veterinario_id = veterinarios.id
        INNER JOIN especialidades ON veterinarios.especialidade_id = especialidades.id
        INNER JOIN contas ON consultas.id = contas.consulta_id
        GROUP BY especialidades.id, especialidades.nome
        ORDER BY Faturamento_Total DESC`,
    );
  }

  // Pergunta 3 - vacinas com dose prevista nos próximos 30 dias (view vw_vacinas_proximas_vencer)
  vacinasProximas() {
    return this.run('SELECT * FROM vw_vacinas_proximas_vencer ORDER BY Data_Proxima_Dose ASC');
  }

  // Pergunta 4 - procedimentos mais realizados e receita gerada
  procedimentosMaisRealizados() {
    return this.run(
      `SELECT procedimentos.nome AS Procedimento_Nome,
              COUNT(consulta_procedimentos.procedimento_id) AS Quantidade_Realizada,
              SUM(procedimentos.valor) AS Receita_Gerada
         FROM procedimentos
        INNER JOIN consulta_procedimentos ON procedimentos.id = consulta_procedimentos.procedimento_id
        INNER JOIN consultas ON consulta_procedimentos.consulta_id = consultas.id
        GROUP BY procedimentos.id, procedimentos.nome
       HAVING COUNT(consulta_procedimentos.procedimento_id) >= 1
        ORDER BY Quantidade_Realizada DESC, Receita_Gerada DESC`,
    );
  }

  // Pergunta 5 - atendimentos por espécie e raça (apenas raças com mais de `minimo` atendimentos)
  atendimentosPorRaca(minimo: number) {
    return this.run(
      `SELECT especies.nome AS Especie_Nome,
              racas.nome AS Raca_Nome,
              COUNT(consultas.id) AS Total_Atendimentos
         FROM consultas
        INNER JOIN pets ON consultas.pet_id = pets.id
        INNER JOIN racas ON pets.raca_id = racas.id
        INNER JOIN especies ON racas.especie_id = especies.id
        GROUP BY especies.id, especies.nome, racas.id, racas.nome
       HAVING COUNT(consultas.id) > ?
        ORDER BY Total_Atendimentos DESC`,
      [minimo],
    );
  }

  // Extra 1 - tutores com maiores gastos
  maioresGastosTutores() {
    return this.run(
      `SELECT tutores.id AS Tutor_ID,
              tutores.nome AS Tutor_Nome,
              COUNT(DISTINCT consultas.id) AS Total_Consultas,
              SUM(contas.valor_total) AS Total_Gasto
         FROM tutores
        INNER JOIN pet_tutores ON tutores.id = pet_tutores.tutor_id
        INNER JOIN pets ON pet_tutores.pet_id = pets.id
        INNER JOIN consultas ON pets.id = consultas.pet_id
        INNER JOIN contas ON consultas.id = contas.consulta_id
        GROUP BY tutores.id, tutores.nome
        ORDER BY Total_Gasto DESC`,
    );
  }

  // Pergunta 6 - medicamentos abaixo do mínimo ou vencidos
  medicamentosEmAlerta() {
    return this.run(
      `SELECT estoques.id AS Estoque_ID,
              estoques.nome_item AS Nome_Item,
              estoques.quantidade AS Quantidade,
              estoques.quantidade_minima AS Quantidade_Minima,
              estoques.validade AS Validade,
              CASE
                WHEN estoques.validade < CURDATE() AND estoques.quantidade < estoques.quantidade_minima THEN 'Vencido e abaixo do mínimo'
                WHEN estoques.validade < CURDATE() THEN 'Vencido'
                ELSE 'Abaixo do mínimo'
              END AS Situacao
         FROM estoques
        WHERE estoques.tipo = 'medicamento'
          AND (estoques.quantidade < estoques.quantidade_minima OR estoques.validade < CURDATE())
        ORDER BY estoques.validade ASC`,
    );
  }

  // Extra 2 - itens com menos de 10 unidades
  estoqueBaixo() {
    return this.run(
      `SELECT estoques.id AS Estoque_ID,
              estoques.nome_item AS Nome_Item,
              estoques.quantidade AS Quantidade_Disponivel,
              CASE
                WHEN estoques.quantidade <= 3 THEN 'Estoque Crítico'
                WHEN estoques.quantidade <= 5 THEN 'Estoque Baixo'
                ELSE 'Atenção para Reposição'
              END AS Situacao_Estoque
         FROM estoques
        WHERE estoques.quantidade < 10
        ORDER BY estoques.quantidade ASC`,
    );
  }

  // Extra - itens (medicamentos e vacinas) abaixo do mínimo configurado em cada item
  estoqueAbaixoMinimo() {
    return this.run(
      `SELECT id AS Estoque_ID, nome_item AS Nome_Item, tipo AS Tipo,
              quantidade AS Quantidade, quantidade_minima AS Quantidade_Minima
         FROM estoques
        WHERE quantidade < quantidade_minima
        ORDER BY (quantidade_minima - quantidade) DESC`,
    );
  }

  // Extra - itens (medicamentos e vacinas) vencidos
  estoqueVencidos() {
    return this.run(
      `SELECT id AS Estoque_ID, nome_item AS Nome_Item, tipo AS Tipo,
              quantidade AS Quantidade, validade AS Validade,
              DATEDIFF(CURDATE(), validade) AS Dias_Vencido
         FROM estoques
        WHERE validade < CURDATE()
        ORDER BY validade ASC`,
    );
  }
}
