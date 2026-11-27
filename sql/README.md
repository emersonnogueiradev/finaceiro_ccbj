Os arquivos em `migrations/` registram mudanças aplicadas uma vez, em ordem. Os de `seeds/` registram os preenchimentos feitos em cada etapa. Não devem ser reexecutados no banco atual: os antigos descrevem estruturas que já foram substituídas.

A migração `004-compartilhar-cadastros.sql` consolida as opções e remove o vínculo delas com um orçamento. Ela exige a estrutura resultante da migração 003. Os itens continuam pertencendo a um orçamento.

`schema.sql` contém a estrutura final para criar um banco **novo e vazio**. Não contém dados e não deve ser executado sobre o banco existente.

No modelo atual, `metas`, `atividades`, `itens_custeio` e `setores` são cadastros globais. Cada nome é único dentro de seu cadastro, e qualquer orçamento pode utilizá-lo por meio das referências em `itens_orcamentarios`.
