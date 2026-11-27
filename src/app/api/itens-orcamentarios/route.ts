import { RepositorioItemOrcamentarioMySQL } from "@/modules/orcamento/repositories/RepositorioItemOrcamentarioMySQL";
import { ListarItensOrcamentariosService } from "@/modules/orcamento/services/ListarItensOrcamentariosService";
import type { OrcamentoComItens } from "@/types/OrcamentoComItens";
import { BuscarOrcamentoService } from "@/modules/orcamento/services/BuscarOrcamentoService";
import { InserirItemOrcamentarioService } from "@/modules/orcamento/services/InserirItemOrcamentarioService";
import { ErroValidacaoItemOrcamentario } from "@/modules/orcamento/regras/validar-novo-item-orcamentario";


export async function GET(request: Request) {
  const url = new URL(request.url);
  const idOrcamento = url.searchParams.get("orcamento");

  if (!idOrcamento) {
    return Response.json(
      { mensagem: "Informe o orçamento." },
      { status: 400 }
    );
  }

  if (!/^[1-9]\d*$/.test(idOrcamento)) {
    return Response.json({ mensagem: "ID de orçamento inválido." }, { status: 400 });
  }

  try {
    const repositorio = new RepositorioItemOrcamentarioMySQL();
    // Uma consulta identifica o orçamento, mesmo que ele ainda não tenha itens.
    const buscarOrcamento = new BuscarOrcamentoService(repositorio);
    const painel = await buscarOrcamento.executar(idOrcamento);

    if (!painel) {
      return Response.json({ mensagem: "Orçamento não encontrado." }, { status: 404 });
    }

    const service = new ListarItensOrcamentariosService(repositorio);

    // A segunda consulta busca os itens diretamente pela chave estrangeira.
    const itens = await service.executar(idOrcamento);

    // Antes respondia apenas com o vetor; agora a página recebe tudo em uma requisição.
    const resultado: OrcamentoComItens = { orcamento: painel, itens };
    return Response.json(resultado);
  } catch {
    return Response.json(
      { mensagem: "Não foi possível consultar os itens orçamentários." },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  let dados: unknown;
  // Antes a leitura estava fora de qualquer try. JSON malformado lança um erro
  // antes de chegar ao service; tratamos essa etapa separadamente para responder 400.
  try {
    dados = await request.json();
  } catch {
    return Response.json(
      { mensagem: "Envie um corpo de requisição em JSON válido." },
      { status: 400 }
    );
  }

  try {
    const repositorio = new RepositorioItemOrcamentarioMySQL();
    const service = new InserirItemOrcamentarioService(repositorio);
    const item = await service.executar(dados);
    // 201 significa que o cadastro foi concluído. Só respondemos após o service terminar.
    return Response.json(item, { status: 201 });
  } catch (erro) {
    // Antes qualquer falha virava 500. Dados inválidos são um problema da entrada (400),
    // e a mensagem da validação informa ao usuário o que precisa ser corrigido.
    if (erro instanceof ErroValidacaoItemOrcamentario) {
      return Response.json(
        { mensagem: erro.message },
        { status: 400 }
      );
    }

    // Falhas inesperadas, como indisponibilidade do banco, permanecem 500.
    // Não devolvemos detalhes internos do banco ou do servidor ao solicitante.
    return Response.json(
      { mensagem: "Não foi possível inserir o item orçamentário." },
      { status: 500 }
    );
  }
}
