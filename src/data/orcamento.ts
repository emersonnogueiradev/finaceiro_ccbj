import type { PainelOrcamento } from "@/types/PainelOrcamento";
import { ItemOrcamentario } from "@/types/ItemOrcamentario";


// Orçamentos disponíveis: cada um identifica um financiamento e um período.
export const paineisOrcamento: PainelOrcamento[] = [
  {
    id: "orcamento-ano-2",
    financiamento: "Contrato de Gestão 005/2025 (CCBJ 25/27)",
    periodo: "Ano 2",
  },
  {
    id: "orcamento-ano-1",
    financiamento: "Contrato de Gestão 005/2025 (CCBJ 25/27)",
    periodo: "Ano 1",
  },
];


// Itens de custeio. Por enquanto, o vínculo usa financiamento e período.
export const orcamento: ItemOrcamentario[] = [
  {
    id: "orc-001",
    periodo: "Ano 2",
    financiamento: "Contrato de Gestão 005/2025 (CCBJ 25/27)",
    meta: "META 1",
    atividade: "atividade 1.1",
    descricao: "BOLSA AUXILIO",
    setor: "AÇÃO CULTURAL",
    previstoReais: 17960.0,
    contratadoReais: 119400.0,
    pagoReais: 9400.0,
  },
  {
  id: "orc-002",
  periodo: "Ano 2",
  financiamento: "Contrato de Gestão 005/2025 (CCBJ 25/27)",
  meta: "META 3",
  atividade: "atividade 3.1",
  descricao: "BOLSA AUXILIO",
  setor: "ESCOLA",
  previstoReais: 753600.0,
  contratadoReais: 471400.0,
  pagoReais: 234100.0,
},
];

