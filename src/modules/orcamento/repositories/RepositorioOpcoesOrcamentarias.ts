import type { OpcoesItemOrcamentario } from "@/types/OpcoesItemOrcamentario";

export interface RepositorioOpcoesOrcamentarias {
  listar(): Promise<OpcoesItemOrcamentario>;
}
