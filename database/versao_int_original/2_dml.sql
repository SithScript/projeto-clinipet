use clinipet;

-- 1. especialidades
insert into especialidades (nome) values 
('Clínico Geral'),
('Dermatologia'),
('Cardiologia'),
('Ortopedia');

-- 2. veterinarios
insert into veterinarios (nome, crmv, especialidade_id) values 
('Dr. Rafael Moreira', 'CRMV-PR 1234', 1),
('Dra. Camila Souza', 'CRMV-PR 5678', 2),
('Dr. Lucas Mendes', 'CRMV-PR 9012', 3),
('Dra. Juliana Alves', 'CRMV-PR 3456', 4);

-- 3. especies
insert into especies (nome) values 
('Cão'),
('Gato'),
('Ave');

-- 4. racas
insert into racas (nome, especie_id) values 
('Labrador', 1),
('Poodle', 1),
('Siamês', 2),
('Persa', 2),
('Calopsita', 3),
('Canário', 3);

-- 5. tutores
insert into tutores (nome, cpf, telefone, email) values 
('Ana Clara Lima', '111.222.333-44', '(41) 98888-1111', 'ana.lima@email.com'),
('Bruno Rocha', '222.333.444-55', '(41) 98888-2222', 'bruno.rocha@email.com'),
('Carla Dias', '333.444.555-66', '(41) 98888-3333', 'carla.dias@email.com'),
('Diego Martins', '444.555.666-77', '(41) 98888-4444', 'diego.martins@email.com'),
('Eliane Farias', '555.666.777-88', '(41) 98888-5555', 'eliane.farias@email.com'),
('Felipe Cardoso', '666.777.888-99', '(41) 98888-6666', 'felipe.cardoso@email.com'),
('Gabriel Nunes', '777.888.999-00', '(41) 98888-7777', 'gabriel.nunes@email.com'),
('Heloisa Ramos', '888.999.000-11', '(41) 98888-8888', 'heloisa.ramos@email.com'),
('Igor Souza (Sem Pet)', '999.000.111-22', '(41) 98888-9999', 'igor.souza@email.com');

-- 6. pets
insert into pets (nome, raca_id, data_nascimento, peso) values 
('Thor', 1, '2020-05-10', 30.50),
('Mel', 2, '2021-02-15', 8.20),
('Luna', 3, '2019-11-20', 4.10),
('Simba', 4, '2022-07-01', 5.00),
('Pipoca', 5, '2023-01-10', 0.10),
('Bolt', 1, '2021-08-12', 28.00),
('Nina', 2, '2018-05-05', 7.50),
('Bela', 3, '2020-10-10', 3.80),
('Bob', 4, '2022-03-22', 4.50),
('Zeca', 5, '2023-04-15', 0.09),
('Zeus', 1, '2019-12-01', 32.00),
('Lola', 2, '2021-06-18', 9.00);

-- 7. relacionamento pet-tutor
insert into pet_tutores (pet_id, tutor_id, responsavel_financeiro) values 
(1, 1, true),
(1, 2, false),
(2, 2, true),
(3, 3, true),
(4, 4, true),
(5, 5, true),
(6, 6, true),
(7, 7, true),
(8, 8, true),
(9, 1, true),
(10, 2, true),
(11, 3, true),
(12, 4, true);

-- 8. estoque
insert into estoques (nome_item, tipo, quantidade, quantidade_minima, validade) values 
('Vacina Raiva V5', 'vacina', 25, 10, '2027-12-31'),
('Vacina V10', 'vacina', 2, 5, '2027-10-15'),
('Dipirona Gotas', 'medicamento', 40, 15, '2026-01-10'),
('Meloxicam 0.5mg', 'medicamento', 3, 10, '2027-08-20'),
('Amoxicilina', 'medicamento', 50, 20, '2028-01-01'),
('Antipulgas Spot-on', 'medicamento', 30, 10, '2028-05-10'),
('Soro Fisiológico', 'medicamento', 100, 30, '2028-12-30'),
('Vacina Gripe Canina', 'vacina', 15, 5, '2027-09-01'),
('Pomada Cicatrizante', 'medicamento', 12, 5, '2027-04-11'),
('Gaze Estéril', 'medicamento', 80, 20, '2030-01-01');

-- 9. consultas
insert into consultas (pet_id, veterinario_id, data_hora, queixa_principal, diagnostico) values 
(1, 1, '2026-01-10 09:00:00', 'Apatia e falta de apetite', 'Infecção leve'),
(2, 2, '2026-01-12 10:30:00', 'Coceira intensa nas orelhas', 'Otite externa'),
(3, 3, '2026-01-15 14:00:00', 'Tosse seca', 'Traqueobronquite'),
(4, 1, '2026-01-20 11:00:00', 'Check-up anual', 'Saúde excelente'),
(5, 2, '2026-02-01 15:30:00', 'Queda de penas', 'Estresse ambiental'),
(6, 4, '2026-02-05 08:30:00', 'Claudicação na pata traseira', 'Displasia leve'),
(7, 1, '2026-02-10 09:30:00', 'Vômitos frequentes', 'Gastrite'),
(8, 3, '2026-02-12 16:00:00', 'Cansaço ao caminhar', 'Sopro cardíaco inicial'),
(9, 2, '2026-02-15 11:00:00', 'Ferida na pele', 'Dermatite alérgica'),
(10, 1, '2026-02-18 13:30:00', 'Revisão geral', 'Saúde estável'),
(11, 4, '2026-02-20 10:00:00', 'Dor articular', 'Artrose inicial'),
(12, 1, '2026-02-22 14:30:00', 'Febre alta', 'Infecção viral'),
(1, 2, '2026-03-01 09:15:00', 'Retorno otite', 'Curado'),
(2, 3, '2026-03-03 11:00:00', 'Retorno tosse', 'Recuperado'),
(3, 1, '2026-03-05 16:00:00', 'Vacinação anual', 'Pronto para vacina');

-- 10. procedimentos
insert into procedimentos (nome, valor) values 
('Consulta Clínica', 150.00),
('Exame de Sangue', 120.00),
('Raio-X', 200.00),
('Limpeza de Ouvido', 80.00),
('Curativo', 60.00),
('Banho e Tosa', 90.00),
('Cirurgia Simples', 600.00),
('Ultrassom', 250.00);

-- Vínculo consultas e procedimentos
insert into consulta_procedimentos (consulta_id, procedimento_id) values 
(1, 1), (1, 2),
(2, 1), (2, 4),
(3, 1), (3, 3),
(4, 1),
(5, 1),
(6, 1), (6, 3),
(7, 1), (7, 2),
(8, 1), (8, 8),
(9, 1), (9, 5),
(10, 1),
(11, 1), (11, 3),
(12, 1), (12, 2),
(13, 1),
(14, 1),
(15, 1);

-- 11. prescricoes
insert into prescricoes (consulta_id, estoque_id, dose, frequencia, duracao) values 
(1, 3, '1 gota/kg', 'A cada 8 horas', '5 dias'),
(2, 4, '1 comprimido', 'A cada 24 horas', '7 dias'),
(3, 5, '250mg', 'A cada 12 horas', '10 dias'),
(6, 4, '1 comprimido', 'A cada 24 horas', '15 dias'),
(7, 3, '1 gota/kg', 'A cada 8 horas', '3 dias'),
(8, 4, '0.5 comprimido', 'A cada 24 horas', '30 dias'),
(9, 6, '1 pipeta', 'Dose única', '1 aplicação'),
(11, 4, '1 comprimido', 'A cada 24 horas', '20 dias'),
(12, 5, '500mg', 'A cada 12 horas', '7 dias'),
(13, 3, '1 gota', 'Se necessário', '2 dias'),
(14, 9, 'Conforme área', 'A cada 12 horas', '5 dias'),
(15, 10, 'Uso local', 'Uma vez ao dia', '4 dias');

-- 12. aplicacoes de vacinas
insert into aplicacoes_vacinas (pet_id, estoque_id, lote, data_aplicacao, data_proxima_dose) values 
(1, 1, 'Lote-R99', '2026-01-20', '2027-01-20'),
(2, 2, 'Lote-V10', '2026-01-25', '2026-12-10'),
(3, 1, 'Lote-R99', '2026-02-02', '2027-02-02'),
(4, 2, 'Lote-V10', '2026-02-10', '2026-12-15'),
(5, 8, 'Lote-G01', '2026-02-12', '2027-02-12'),
(6, 1, 'Lote-R99', '2026-02-15', '2027-02-15'),
(7, 2, 'Lote-V10', '2026-02-18', '2027-02-18'),
(8, 8, 'Lote-G01', '2026-02-20', '2027-02-20');

-- 13. cirurgias e internacoes
insert into cirurgias_internacoes (pet_id, veterinario_id, tipo, data_entrada, data_saida, observacoes) values 
(1, 1, 'cirurgia', '2026-01-20 08:00:00', '2026-01-20 14:00:00', 'Retirada de corpo estranho leve'),
(6, 4, 'cirurgia', '2026-02-05 13:00:00', '2026-02-05 18:30:00', 'Correção ortopédica menor'),
(8, 3, 'internacao', '2026-02-12 10:00:00', '2026-02-14 12:00:00', 'Estabilização cardíaca');

-- 14. convenios
insert into convenios (nome, percentual_desconto) values 
('PetAmigo Ouro', 15.00),
('Plano PetSaúde', 10.00),
('Sem Convênio', 0.00);

-- 15. contas
insert into contas (consulta_id, tutor_id, convenio_id, valor_total, forma_pagamento, status_pagamento) values 
(1, 1, 1, 229.50, 'pix', 'pago'),
(2, 2, 2, 207.00, 'cartao credito', 'pago'),
(3, 3, 3, 350.00, 'cartao debito', 'pago'),
(4, 4, 3, 150.00, 'dinheiro', 'pago'),
(5, 5, 3, 150.00, 'pix', 'pago'),
(6, 6, 1, 297.50, 'cartao credito', 'pendente'),
(7, 7, 2, 243.00, 'pix', 'pago'),
(8, 8, 3, 400.00, 'cartao credito', 'pendente'),
(9, 1, 3, 210.00, 'dinheiro', 'pago'),
(10, 2, 1, 127.50, 'pix', 'pago');