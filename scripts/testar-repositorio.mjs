import { RepositorioItemOrcamentarioMySQL } from "../src/modules/orcamento/repositories/RepositorioItemOrcamentarioMySQL.ts";
import { conexaoBanco } from "../src/lib/conexao_banco.ts";
import { ListarItensOrcamentariosService } from "../src/modules/orcamento/services/ListarItensOrcamentariosService.ts";

async function testar() {
  try {
    const repositorio = new RepositorioItemOrcamentarioMySQL();
    const service = new ListarItensOrcamentariosService(repositorio);

    // Use o ID do orçamento cadastrado no banco (1 = Ano 2 neste ambiente).
    const itens = await service.executar("1");

    console.log(`Itens encontrados: ${itens.length}`);
    console.table(itens);
  } catch (erro) {
    console.error("Falha na consulta. Código:", erro.code ?? "DESCONHECIDO");
    process.exitCode = 1;
  } finally {
    // Libera as conexões para o processo encerrar após o teste.
    await conexaoBanco.end();
  }
}

await testar();
