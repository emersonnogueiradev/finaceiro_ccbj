import { RepositorioOpcoesOrcamentariasMySQL } from "@/modules/orcamento/repositories/RepositorioOpcoesOrcamentariasMySQL";
import { ListarOpcoesOrcamentariasService } from "@/modules/orcamento/services/ListarOpcoesOrcamentariasService";

export async function GET() {
  try {
    const service = new ListarOpcoesOrcamentariasService(new RepositorioOpcoesOrcamentariasMySQL());
    return Response.json(await service.executar());
  } catch {
    return Response.json({ mensagem: "Não foi possível consultar as opções de cadastro." }, { status: 500 });
  }
}
