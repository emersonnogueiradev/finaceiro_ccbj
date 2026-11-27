import type { RepositorioOpcoesOrcamentarias } from "../repositories/RepositorioOpcoesOrcamentarias";

export class ListarOpcoesOrcamentariasService {
  constructor(private repositorio: RepositorioOpcoesOrcamentarias) {}

  async executar() {
    return this.repositorio.listar();
  }
}
