import type { ItemOrcamentario } from "@/types/ItemOrcamentario";
import type { RepositorioItemOrcamentario } from "../repositories/RepositorioItemOrcamentario";

export class ListarItensOrcamentariosService {
  private repositorio: RepositorioItemOrcamentario;

  constructor(repositorio: RepositorioItemOrcamentario) {
    this.repositorio = repositorio;
  }

  async executar(orcamentoId: string): Promise<ItemOrcamentario[]> {
    return this.repositorio.listarPorOrcamento(orcamentoId);
  }
}



