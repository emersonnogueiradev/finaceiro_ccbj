import { RepositorioItemOrcamentarioMySQL } from "@/modules/orcamento/repositories/RepositorioItemOrcamentarioMySQL";
import { BuscarOrcamentoService } from "@/modules/orcamento/services/BuscarOrcamentoService";

// Novo: GET /api/orcamentos/1 retorna só o orçamento escolhido, inclusive se não tiver itens.
export async function GET(_request: Request, contexto: { params: Promise<{ id: string }> }) {
  const { id } = await contexto.params;
  if (!/^[1-9]\d*$/.test(id)) {
    return Response.json({ mensagem: "ID de orçamento inválido." }, { status: 400 });
  }
  try {
    const service = new BuscarOrcamentoService(new RepositorioItemOrcamentarioMySQL());
    const orcamento = await service.executar(id);
    if (!orcamento) {
      return Response.json({ mensagem: "Orçamento não encontrado." }, { status: 404 });
    }
    return Response.json(orcamento);
  } catch {
    return Response.json({ mensagem: "Não foi possível consultar o orçamento." }, { status: 500 });
  }
}
