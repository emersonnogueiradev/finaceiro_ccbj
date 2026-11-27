-- Valores fictícios para testes locais. Executar apenas uma vez.
-- Mantém o item existente e usa as opções de configuracoes-orcamento.ts.
START TRANSACTION;

INSERT INTO orcamentos (financiamento, periodo)
VALUES ('Contrato de Gestão 005/2025 (CCBJ 25/27)', 'Ano 1');

INSERT INTO itens_orcamentarios
  (orcamento_id, meta, atividade, descricao, setor, previsto_reais)
SELECT o.id, exemplos.meta, exemplos.atividade, exemplos.descricao, exemplos.setor, exemplos.previsto_reais
FROM orcamentos AS o
INNER JOIN (
  SELECT 'Ano 2' AS periodo, 'META 2' AS meta, 'atividade 2.1' AS atividade,
    'ORG. E PRODUCAO DE EVENTOS' AS descricao, 'NARTE' AS setor, 85000.00 AS previsto_reais
  UNION ALL SELECT 'Ano 2', 'META 3', 'atividade 3.1', 'PROFESSOR / PALESTRANTE / MONITOR', 'ESCOLA', 120000.50
  UNION ALL SELECT 'Ano 2', 'CUSTEIO OPERACIONAL', 'custeio operacional', 'ENERGIA ELETRICA', 'GESTÃO OPERACIONAL', 48000.00
  UNION ALL SELECT 'Ano 2', 'CUSTEIO OPERACIONAL', 'custeio operacional', 'MATERIAL DE EXPEDIENTE', 'ADM', 12500.75
  UNION ALL SELECT 'Ano 1', 'META 1', 'atividade 1.1', 'BOLSA AUXILIO', 'AÇÃO CULTURAL', 180000.00
  UNION ALL SELECT 'Ano 1', 'META 2', 'atividade 2.1', 'SERVICOS AUDIO VISUAL FOTO E VIDEO', 'COMUNICAÇÃO', 35000.25
  UNION ALL SELECT 'Ano 1', 'META 3', 'atividade 3.1', 'PROFESSOR / PALESTRANTE / MONITOR', 'ESCOLA', 95000.00
  UNION ALL SELECT 'Ano 1', 'CUSTEIO OPERACIONAL', 'custeio operacional', 'INTERNET', 'ADM', 9600.00
  UNION ALL SELECT 'Ano 1', 'FOLHA DE PAGAMENTO', 'folha de pagamento', 'FOLHA DE PAGAMENTO', 'GESTÃO OPERACIONAL', 320000.00
) AS exemplos ON exemplos.periodo = o.periodo
WHERE o.financiamento = 'Contrato de Gestão 005/2025 (CCBJ 25/27)';

COMMIT;
