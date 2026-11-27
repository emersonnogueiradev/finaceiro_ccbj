-- Estrutura atual para banco NOVO e vazio. Não executar sobre o banco existente.
-- Opções compartilhadas, sem configuração por orçamento.

CREATE TABLE `orcamentos` (
  `id` int(10) unsigned NOT NULL AUTO_INCREMENT,
  `financiamento` varchar(255) NOT NULL,
  `periodo` varchar(50) NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_orcamentos_financiamento_periodo` (`financiamento`,`periodo`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `metas` (
  `id` int(10) unsigned NOT NULL AUTO_INCREMENT,
  `nome` varchar(100) NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_metas_nome` (`nome`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `atividades` (
  `id` int(10) unsigned NOT NULL AUTO_INCREMENT,
  `nome` varchar(100) NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_atividades_nome` (`nome`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `itens_custeio` (
  `id` int(10) unsigned NOT NULL AUTO_INCREMENT,
  `nome` varchar(255) NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_itens_custeio_nome` (`nome`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `setores` (
  `id` int(10) unsigned NOT NULL AUTO_INCREMENT,
  `nome` varchar(100) NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_setores_nome` (`nome`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `itens_orcamentarios` (
  `id` int(10) unsigned NOT NULL AUTO_INCREMENT,
  `orcamento_id` int(10) unsigned NOT NULL,
  `previsto_reais` decimal(12,2) unsigned NOT NULL,
  `meta_id` int(10) unsigned NOT NULL,
  `atividade_id` int(10) unsigned NOT NULL,
  `item_custeio_id` int(10) unsigned NOT NULL,
  `setor_id` int(10) unsigned NOT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_itens_orcamento` (`orcamento_id`),
  KEY `fk_item_meta` (`meta_id`),
  KEY `fk_item_atividade` (`atividade_id`),
  KEY `fk_item_custeio` (`item_custeio_id`),
  KEY `fk_item_setor` (`setor_id`),
  CONSTRAINT `fk_item_atividade` FOREIGN KEY (`atividade_id`) REFERENCES `atividades` (`id`),
  CONSTRAINT `fk_item_custeio` FOREIGN KEY (`item_custeio_id`) REFERENCES `itens_custeio` (`id`),
  CONSTRAINT `fk_item_meta` FOREIGN KEY (`meta_id`) REFERENCES `metas` (`id`),
  CONSTRAINT `fk_item_setor` FOREIGN KEY (`setor_id`) REFERENCES `setores` (`id`),
  CONSTRAINT `fk_itens_orcamentarios_orcamento` FOREIGN KEY (`orcamento_id`) REFERENCES `orcamentos` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

