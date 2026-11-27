-- Etapa 1: cria apenas os cadastros de opções, sem alterar tabelas ou registros existentes.
-- O sistema ainda não consulta estas tabelas; as opções do formulário permanecem no arquivo fixo.
-- Cada cadastro tem ID próprio e pertence a um orçamento existente.

CREATE TABLE metas_orcamento (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  orcamento_id INT UNSIGNED NOT NULL,
  nome VARCHAR(100) NOT NULL,
  PRIMARY KEY (id),
  -- O mesmo nome pode existir em outros orçamentos, mas não se repetir dentro de um deles.
  UNIQUE KEY uq_metas_orcamento_nome (orcamento_id, nome),
  -- Impede cadastrar uma opção vinculada a um orçamento que não existe.
  CONSTRAINT fk_metas_orcamento FOREIGN KEY (orcamento_id)
    REFERENCES orcamentos (id) ON DELETE RESTRICT ON UPDATE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE atividades_orcamento (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  orcamento_id INT UNSIGNED NOT NULL,
  nome VARCHAR(100) NOT NULL,
  PRIMARY KEY (id),
  UNIQUE KEY uq_atividades_orcamento_nome (orcamento_id, nome),
  CONSTRAINT fk_atividades_orcamento FOREIGN KEY (orcamento_id)
    REFERENCES orcamentos (id) ON DELETE RESTRICT ON UPDATE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Opções como "BOLSA AUXILIO". Não confundir com as linhas de itens_orcamentarios,
-- que combinam as escolhas e possuem o valor previsto.
CREATE TABLE itens_custeio_orcamento (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  orcamento_id INT UNSIGNED NOT NULL,
  nome VARCHAR(255) NOT NULL,
  PRIMARY KEY (id),
  UNIQUE KEY uq_itens_custeio_orcamento_nome (orcamento_id, nome),
  CONSTRAINT fk_itens_custeio_orcamento FOREIGN KEY (orcamento_id)
    REFERENCES orcamentos (id) ON DELETE RESTRICT ON UPDATE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE setores_orcamento (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  orcamento_id INT UNSIGNED NOT NULL,
  nome VARCHAR(100) NOT NULL,
  PRIMARY KEY (id),
  UNIQUE KEY uq_setores_orcamento_nome (orcamento_id, nome),
  CONSTRAINT fk_setores_orcamento FOREIGN KEY (orcamento_id)
    REFERENCES orcamentos (id) ON DELETE RESTRICT ON UPDATE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- As quatro listas são independentes: não criamos vínculo de atividade com meta.
-- Ainda não adicionamos meta_id/atividade_id/etc. aos itens; isso será outra etapa.
