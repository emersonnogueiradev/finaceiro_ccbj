
import type { RepositorioItemOrcamentario } from "../repositories/RepositorioItemOrcamentario";
import type { ItemOrcamentario } from "@/types/ItemOrcamentario";
import { ErroValidacaoItemOrcamentario, validarNovoItemOrcamentario } from "../regras/validar-novo-item-orcamentario";

// Coordena o cadastro sem depender de Request, Response, SQL ou React.
export class InserirItemOrcamentarioService {
  constructor(private repositorio: RepositorioItemOrcamentario) {}

  async executar(entrada: unknown): Promise<ItemOrcamentario> {
    // 1. Valida e prepara os dados antes de chamar qualquer operação do repositório.
    const item = validarNovoItemOrcamentario(entrada);

    // 2. O formato do ID pode estar correto, mas o orçamento precisa existir.
    // Usamos a interface: funciona com MySQL ou memória, sem SQL dentro do service.
    const orcamento = await this.repositorio.buscarOrcamentoPorId(item.orcamentoId);
    if (!orcamento) {
      throw new ErroValidacaoItemOrcamentario("Orçamento não encontrado.");
    }

    // 3. Só dados válidos seguem para inserção. Erros do banco continuam sendo propagados.
    return this.repositorio.inserirItemOrcamentario(item);
  }
}
