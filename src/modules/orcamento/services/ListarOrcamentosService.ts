import { PainelOrcamento } from "@/types/PainelOrcamento"
import type { RepositorioItemOrcamentario } from "../repositories/RepositorioItemOrcamentario";

export class ListarOrcamentosService {
  private repositorio: RepositorioItemOrcamentario;

  constructor(repositorio: RepositorioItemOrcamentario) {
    this.repositorio = repositorio;
  }

  async executar(): Promise<PainelOrcamento[]> {
    return this.repositorio.listarOrcamentos();
  }
}



