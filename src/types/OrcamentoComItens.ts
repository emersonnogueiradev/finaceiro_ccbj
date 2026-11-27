import type { PainelOrcamento } from "./PainelOrcamento";
import type { ItemOrcamentario } from "./ItemOrcamentario";

// Uma resposta contém o orçamento e seu vetor de itens (que pode estar vazio).
export type OrcamentoComItens = {
  orcamento: PainelOrcamento;
  itens: ItemOrcamentario[];
};
