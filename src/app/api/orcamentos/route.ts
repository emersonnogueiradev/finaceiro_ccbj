import { RepositorioItemOrcamentarioMySQL } from "@/modules/orcamento/repositories/RepositorioItemOrcamentarioMySQL";
import { ListarOrcamentosService } from "@/modules/orcamento/services/ListarOrcamentosService";


export async function GET() {


  try {
    const repositorio = new RepositorioItemOrcamentarioMySQL();
    const service = new ListarOrcamentosService(repositorio);

    const orcamentos = await service.executar();

    return Response.json(orcamentos);
  } catch {
    return Response.json(
      { mensagem: "Não foi possível consultar os orçamentos." },
      { status: 500 }
    );
  }
}