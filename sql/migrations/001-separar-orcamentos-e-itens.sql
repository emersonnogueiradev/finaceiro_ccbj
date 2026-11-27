-- Migração aplicada uma única vez sobre a tabela custeio existente.
-- Preserva os IDs dos itens e os valores em reais.
CREATE TABLE orcamentos (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  financiamento VARCHAR(255) NOT NULL,
  periodo VARCHAR(50) NOT NULL,
  PRIMARY KEY (id),
  UNIQUE KEY uq_orcamentos_financiamento_periodo (financiamento, periodo)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT INTO orcamentos (financiamento, periodo)
SELECT DISTINCT financiamento, periodo FROM custeio;

RENAME TABLE custeio TO itens_orcamentarios;

ALTER TABLE itens_orcamentarios
ADD COLUMN orcamento_id INT UNSIGNED NULL AFTER id;

UPDATE itens_orcamentarios AS item
INNER JOIN orcamentos AS orcamento
  ON orcamento.financiamento = item.financiamento
  AND orcamento.periodo = item.periodo
SET item.orcamento_id = orcamento.id;

ALTER TABLE itens_orcamentarios
  MODIFY COLUMN orcamento_id INT UNSIGNED NOT NULL,
  ADD CONSTRAINT fk_itens_orcamentarios_orcamento
    FOREIGN KEY (orcamento_id) REFERENCES orcamentos (id)
    ON DELETE RESTRICT ON UPDATE RESTRICT;

ALTER TABLE itens_orcamentarios
  DROP COLUMN financiamento,
  DROP COLUMN periodo;
