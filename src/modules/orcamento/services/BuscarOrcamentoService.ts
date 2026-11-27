import type { RepositorioItemOrcamentario } from "../repositories/RepositorioItemOrcamentario";

// Novo: busca os dados de um orçamento, sem carregar todas as opções do menu.
export class BuscarOrcamentoService {
  constructor(private repositorio: RepositorioItemOrcamentario) {}

  async executar(id: string) {
    return this.repositorio.buscarOrcamentoPorId(id);
  }
}
