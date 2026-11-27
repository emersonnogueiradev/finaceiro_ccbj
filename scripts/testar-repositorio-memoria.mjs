import { RepositorioItemOrcamentarioMemoria } from "../src/modules/orcamento/repositories/RepositorioItemOrcamentarioMemoria.ts";

import { ListarItensOrcamentariosService } from "../src/modules/orcamento/services/ListarItensOrcamentariosService.ts";

async function testar() {
  try {
    const repositorio = new RepositorioItemOrcamentarioMemoria();
    const service = new ListarItensOrcamentariosService(repositorio);
    const itens = await service.executar("orcamento-ano-2");

    console.log(`Itens encontrados em memória: ${itens.length}`);
    console.table(itens);
  } catch (erro) {
    console.error("Falha ao consultar o repository em memória:", erro.message);
    process.exitCode = 1;
  }
}

await testar();
