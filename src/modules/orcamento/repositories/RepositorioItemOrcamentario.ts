import type { ItemOrcamentario } from "@/types/ItemOrcamentario";
import { PainelOrcamento } from "@/types/PainelOrcamento";
import type { DadosNovoItemOrcamentario } from "@/types/DadosNovoItemOrcamentario";

export interface RepositorioItemOrcamentario {
  listarPorOrcamento(orcamentoId: string): Promise<ItemOrcamentario[]>;
  listarOrcamentos(): Promise<PainelOrcamento[]>;
  // Antes só listávamos todos; agora podemos consultar apenas o ID escolhido.
  buscarOrcamentoPorId(id: string): Promise<PainelOrcamento | null>;

  inserirItemOrcamentario(item: DadosNovoItemOrcamentario): Promise<ItemOrcamentario>;
}
