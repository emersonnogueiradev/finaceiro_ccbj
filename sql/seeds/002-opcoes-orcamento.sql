-- Opções copiadas de src/data/configuracoes-orcamento.ts, sem alterar esse arquivo.
-- A única lista fixa completa era a do Ano 2. Reutilizada para ambos os orçamentos por solicitação.
-- ID 1 = Ano 2; ID 2 = Ano 1. Cada opção pertence a um orçamento, com ID próprio.
-- Insere apenas opções ausentes, sem sobrescrever registros existentes.
START TRANSACTION;

INSERT INTO metas_orcamento (orcamento_id, nome)
SELECT orcamento.id, opcao.nome
FROM orcamentos AS orcamento
CROSS JOIN (
    SELECT 'META 1' AS nome
    UNION ALL SELECT 'META 2'
    UNION ALL SELECT 'META 3'
    UNION ALL SELECT 'CUSTEIO OPERACIONAL'
    UNION ALL SELECT 'FOLHA DE PAGAMENTO'
) AS opcao
WHERE orcamento.id IN (1, 2)
  AND NOT EXISTS (
    SELECT 1 FROM metas_orcamento AS existente
    WHERE existente.orcamento_id = orcamento.id AND existente.nome = opcao.nome
  );

INSERT INTO atividades_orcamento (orcamento_id, nome)
SELECT orcamento.id, opcao.nome
FROM orcamentos AS orcamento
CROSS JOIN (
    SELECT 'atividade 1.1' AS nome
    UNION ALL SELECT 'atividade 2.1'
    UNION ALL SELECT 'atividade 3.1'
    UNION ALL SELECT 'custeio operacional'
    UNION ALL SELECT 'folha de pagamento'
) AS opcao
WHERE orcamento.id IN (1, 2)
  AND NOT EXISTS (
    SELECT 1 FROM atividades_orcamento AS existente
    WHERE existente.orcamento_id = orcamento.id AND existente.nome = opcao.nome
  );

INSERT INTO itens_custeio_orcamento (orcamento_id, nome)
SELECT orcamento.id, opcao.nome
FROM orcamentos AS orcamento
CROSS JOIN (
    SELECT 'ADIANTAMENTO A FUNCIONARIO (Suprimento Fundos)' AS nome
    UNION ALL SELECT 'AGUA E ESGOTO'
    UNION ALL SELECT 'AQUIS. BENS DE PEQ. VALOR'
    UNION ALL SELECT 'ARRENDAMENTO SOFTWARES / LICENCAS'
    UNION ALL SELECT 'BOLSA AUXILIO'
    UNION ALL SELECT 'BUFFET / CAMARIM / ALIMENTACAO / LANCHES'
    UNION ALL SELECT 'CACHE'
    UNION ALL SELECT 'CUSTOS IDM'
    UNION ALL SELECT 'ENERGIA ELETRICA'
    UNION ALL SELECT 'FOLHA DE PAGAMENTO'
    UNION ALL SELECT 'INSUMOS / INGREDIENTES'
    UNION ALL SELECT 'INTERNET'
    UNION ALL SELECT 'LOCACAO DE VEICULOS / TRASLADO'
    UNION ALL SELECT 'LOCACAO EQUIP./MATER./ESPACO'
    UNION ALL SELECT 'MATERIAL DE EXPEDIENTE'
    UNION ALL SELECT 'MATERIAL DE INFORMATICA'
    UNION ALL SELECT 'MATERIAL DE LIMPEZA'
    UNION ALL SELECT 'MATERIAL DE PROTECAO E SEGURANCA'
    UNION ALL SELECT 'ORG. E PRODUCAO DE EVENTOS'
    UNION ALL SELECT 'PESQUISA E CURADORIA'
    UNION ALL SELECT 'PROFESSOR / PALESTRANTE / MONITOR'
    UNION ALL SELECT 'SEGUROS'
    UNION ALL SELECT 'SERV. TEC. ESPECIALIZADOS'
    UNION ALL SELECT 'SERVICOS AUDIO VISUAL FOTO E VIDEO'
    UNION ALL SELECT 'SERVICOS DE LIMPEZA E CONSERVACAO'
    UNION ALL SELECT 'SERVICOS DE VIGILANCIA E SEGURANCA'
    UNION ALL SELECT 'SERVICOS GRAFICOS'
    UNION ALL SELECT 'SERVICOS MANUT. MOVEIS E EQUIPAMENTOS'
    UNION ALL SELECT 'SERVIÇOS E MATERIAL DE MANUTENCAO'
    UNION ALL SELECT 'TARIFAS BANCARIAS'
    UNION ALL SELECT 'TAXAS EMOLUMENTOS'
    UNION ALL SELECT 'TELEFONE'
    UNION ALL SELECT 'TREINAMENTOS / CURSOS'
) AS opcao
WHERE orcamento.id IN (1, 2)
  AND NOT EXISTS (
    SELECT 1 FROM itens_custeio_orcamento AS existente
    WHERE existente.orcamento_id = orcamento.id AND existente.nome = opcao.nome
  );

INSERT INTO setores_orcamento (orcamento_id, nome)
SELECT orcamento.id, opcao.nome
FROM orcamentos AS orcamento
CROSS JOIN (
    SELECT 'AÇÃO CULTURAL' AS nome
    UNION ALL SELECT 'ADM'
    UNION ALL SELECT 'COMUNICAÇÃO'
    UNION ALL SELECT 'ESCOLA'
    UNION ALL SELECT 'GESTÃO OPERACIONAL'
    UNION ALL SELECT 'NARTE'
) AS opcao
WHERE orcamento.id IN (1, 2)
  AND NOT EXISTS (
    SELECT 1 FROM setores_orcamento AS existente
    WHERE existente.orcamento_id = orcamento.id AND existente.nome = opcao.nome
  );

COMMIT;
