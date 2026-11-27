-- Etapa 4: consolida as opções repetidas em cadastros compartilhados.
-- Aplicar uma única vez, sobre a estrutura resultante da migração 003.
-- Fazer backup e pausar cadastros durante a migração. DDL faz commit implícito no MariaDB.
-- Um nome terá um ID global; qualquer orçamento poderá usar qualquer opção.

CREATE TABLE metas (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  nome VARCHAR(100) NOT NULL,
  PRIMARY KEY (id),
  UNIQUE KEY uq_metas_nome (nome)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Mantém o menor ID existente de cada nome e consolida as cópias dos outros orçamentos.
INSERT INTO metas (id, nome)
SELECT opcao.id, opcao.nome FROM metas_orcamento AS opcao
INNER JOIN (SELECT MIN(id) AS id FROM metas_orcamento GROUP BY nome) AS unica ON unica.id = opcao.id;

CREATE TABLE atividades (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  nome VARCHAR(100) NOT NULL,
  PRIMARY KEY (id),
  UNIQUE KEY uq_atividades_nome (nome)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Mantém o menor ID existente de cada nome e consolida as cópias dos outros orçamentos.
INSERT INTO atividades (id, nome)
SELECT opcao.id, opcao.nome FROM atividades_orcamento AS opcao
INNER JOIN (SELECT MIN(id) AS id FROM atividades_orcamento GROUP BY nome) AS unica ON unica.id = opcao.id;

CREATE TABLE itens_custeio (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  nome VARCHAR(255) NOT NULL,
  PRIMARY KEY (id),
  UNIQUE KEY uq_itens_custeio_nome (nome)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Mantém o menor ID existente de cada nome e consolida as cópias dos outros orçamentos.
INSERT INTO itens_custeio (id, nome)
SELECT opcao.id, opcao.nome FROM itens_custeio_orcamento AS opcao
INNER JOIN (SELECT MIN(id) AS id FROM itens_custeio_orcamento GROUP BY nome) AS unica ON unica.id = opcao.id;

CREATE TABLE setores (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  nome VARCHAR(100) NOT NULL,
  PRIMARY KEY (id),
  UNIQUE KEY uq_setores_nome (nome)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Mantém o menor ID existente de cada nome e consolida as cópias dos outros orçamentos.
INSERT INTO setores (id, nome)
SELECT opcao.id, opcao.nome FROM setores_orcamento AS opcao
INNER JOIN (SELECT MIN(id) AS id FROM setores_orcamento GROUP BY nome) AS unica ON unica.id = opcao.id;

ALTER TABLE itens_orcamentarios
  ADD COLUMN meta_id_global INT UNSIGNED NULL,
  ADD COLUMN atividade_id_global INT UNSIGNED NULL,
  ADD COLUMN item_custeio_id_global INT UNSIGNED NULL,
  ADD COLUMN setor_id_global INT UNSIGNED NULL;

UPDATE itens_orcamentarios AS item
INNER JOIN metas_orcamento AS antigo_meta ON antigo_meta.id = item.meta_id
INNER JOIN metas AS meta ON meta.nome = antigo_meta.nome
INNER JOIN atividades_orcamento AS antigo_atividade ON antigo_atividade.id = item.atividade_id
INNER JOIN atividades AS atividade ON atividade.nome = antigo_atividade.nome
INNER JOIN itens_custeio_orcamento AS antigo_custeio ON antigo_custeio.id = item.item_custeio_id
INNER JOIN itens_custeio AS custeio ON custeio.nome = antigo_custeio.nome
INNER JOIN setores_orcamento AS antigo_setor ON antigo_setor.id = item.setor_id
INNER JOIN setores AS setor ON setor.nome = antigo_setor.nome
SET item.meta_id_global = meta.id,
    item.atividade_id_global = atividade.id,
    item.item_custeio_id_global = custeio.id,
    item.setor_id_global = setor.id;

-- Antes de trocar as colunas, conferir que todas as referências foram preenchidas.
-- Índice próprio mantém a chave estrangeira do orçamento ao retirar os índices compostos.
ALTER TABLE itens_orcamentarios ADD INDEX idx_itens_orcamento (orcamento_id);

ALTER TABLE itens_orcamentarios
  DROP FOREIGN KEY fk_item_meta_orcamento,
  DROP FOREIGN KEY fk_item_atividade_orcamento,
  DROP FOREIGN KEY fk_item_custeio_orcamento,
  DROP FOREIGN KEY fk_item_setor_orcamento;

ALTER TABLE itens_orcamentarios
  DROP INDEX fk_item_meta_orcamento,
  DROP INDEX fk_item_atividade_orcamento,
  DROP INDEX fk_item_custeio_orcamento,
  DROP INDEX fk_item_setor_orcamento,
  DROP COLUMN meta_id,
  DROP COLUMN atividade_id,
  DROP COLUMN item_custeio_id,
  DROP COLUMN setor_id,
  CHANGE COLUMN meta_id_global meta_id INT UNSIGNED NOT NULL,
  CHANGE COLUMN atividade_id_global atividade_id INT UNSIGNED NOT NULL,
  CHANGE COLUMN item_custeio_id_global item_custeio_id INT UNSIGNED NOT NULL,
  CHANGE COLUMN setor_id_global setor_id INT UNSIGNED NOT NULL;

ALTER TABLE itens_orcamentarios
  ADD CONSTRAINT fk_item_meta FOREIGN KEY (meta_id)
    REFERENCES metas (id) ON DELETE RESTRICT ON UPDATE RESTRICT,
  ADD CONSTRAINT fk_item_atividade FOREIGN KEY (atividade_id)
    REFERENCES atividades (id) ON DELETE RESTRICT ON UPDATE RESTRICT,
  ADD CONSTRAINT fk_item_custeio FOREIGN KEY (item_custeio_id)
    REFERENCES itens_custeio (id) ON DELETE RESTRICT ON UPDATE RESTRICT,
  ADD CONSTRAINT fk_item_setor FOREIGN KEY (setor_id)
    REFERENCES setores (id) ON DELETE RESTRICT ON UPDATE RESTRICT;

-- Apenas após comparar os textos e valores da listagem com o backup.
DROP TABLE metas_orcamento, atividades_orcamento, itens_custeio_orcamento, setores_orcamento;
