// Dados de entrada: o banco gera o ID; financiamento/período vêm do orçamento relacionado.
export type DadosNovoItemOrcamentario = {
  orcamentoId: string;
  meta: string;
  atividade: string;
  descricao: string;
  setor: string;
  previstoReais: number;
};
