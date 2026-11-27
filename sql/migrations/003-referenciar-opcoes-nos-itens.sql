-- Etapa 3: troca os textos dos itens por referências aos cadastros do mesmo orçamento.
-- Executar uma única vez, após as migrações 001/002 e o preenchimento dos cadastros.
-- Antes de executar, conferir que cada texto tem uma opção correspondente e guardar backup.
-- DDL no MariaDB faz commit implícito; estas etapas não são uma transação reversível.
-- Manter o servidor sem receber cadastros durante a migração.

-- A chave composta permite garantir que a opção pertença ao orçamento do item.
ALTER TABLE metas_orcamento
  ADD UNIQUE KEY uq_meta_orcamento_id (orcamento_id, id);

-- A chave composta permite garantir que a opção pertença ao orçamento do item.
ALTER TABLE atividades_orcamento
  ADD UNIQUE KEY uq_atividade_orcamento_id (orcamento_id, id);

-- A chave composta permite garantir que a opção pertença ao orçamento do item.
ALTER TABLE itens_custeio_orcamento
  ADD UNIQUE KEY uq_custeio_orcamento_id (orcamento_id, id);

-- A chave composta permite garantir que a opção pertença ao orçamento do item.
ALTER TABLE setores_orcamento
  ADD UNIQUE KEY uq_setor_orcamento_id (orcamento_id, id);

ALTER TABLE itens_orcamentarios
  ADD COLUMN meta_id INT UNSIGNED NULL,
  ADD COLUMN atividade_id INT UNSIGNED NULL,
  ADD COLUMN item_custeio_id INT UNSIGNED NULL,
  ADD COLUMN setor_id INT UNSIGNED NULL;

UPDATE itens_orcamentarios AS item
INNER JOIN metas_orcamento AS meta
  ON meta.orcamento_id = item.orcamento_id AND meta.nome = item.meta
INNER JOIN atividades_orcamento AS atividade
  ON atividade.orcamento_id = item.orcamento_id AND atividade.nome = item.atividade
INNER JOIN itens_custeio_orcamento AS custeio
  ON custeio.orcamento_id = item.orcamento_id AND custeio.nome = item.descricao
INNER JOIN setores_orcamento AS setor
  ON setor.orcamento_id = item.orcamento_id AND setor.nome = item.setor
SET item.meta_id = meta.id,
    item.atividade_id = atividade.id,
    item.item_custeio_id = custeio.id,
    item.setor_id = setor.id;

-- Conferir que os quatro IDs foram preenchidos e que os JOINs reconstituem os mesmos dados.
ALTER TABLE itens_orcamentarios
  MODIFY COLUMN meta_id INT UNSIGNED NOT NULL,
  MODIFY COLUMN atividade_id INT UNSIGNED NOT NULL,
  MODIFY COLUMN item_custeio_id INT UNSIGNED NOT NULL,
  MODIFY COLUMN setor_id INT UNSIGNED NOT NULL,
  ADD CONSTRAINT fk_item_meta_orcamento
    FOREIGN KEY (orcamento_id, meta_id) REFERENCES metas_orcamento (orcamento_id, id)
    ON DELETE RESTRICT ON UPDATE RESTRICT,
  ADD CONSTRAINT fk_item_atividade_orcamento
    FOREIGN KEY (orcamento_id, atividade_id) REFERENCES atividades_orcamento (orcamento_id, id)
    ON DELETE RESTRICT ON UPDATE RESTRICT,
  ADD CONSTRAINT fk_item_custeio_orcamento
    FOREIGN KEY (orcamento_id, item_custeio_id) REFERENCES itens_custeio_orcamento (orcamento_id, id)
    ON DELETE RESTRICT ON UPDATE RESTRICT,
  ADD CONSTRAINT fk_item_setor_orcamento
    FOREIGN KEY (orcamento_id, setor_id) REFERENCES setores_orcamento (orcamento_id, id)
    ON DELETE RESTRICT ON UPDATE RESTRICT;

-- Somente depois da conferência: os nomes passam a vir dos cadastros via JOIN.
ALTER TABLE itens_orcamentarios
  DROP COLUMN meta,
  DROP COLUMN atividade,
  DROP COLUMN descricao,
  DROP COLUMN setor;
