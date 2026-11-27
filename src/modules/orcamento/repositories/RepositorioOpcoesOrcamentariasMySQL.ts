import type { RowDataPacket } from "mysql2/promise";
import { conexaoBanco } from "@/lib/conexao_banco";
import type { RepositorioOpcoesOrcamentarias } from "./RepositorioOpcoesOrcamentarias";
import type { OpcoesItemOrcamentario } from "@/types/OpcoesItemOrcamentario";

interface LinhaOpcao extends RowDataPacket { nome: string }

export class RepositorioOpcoesOrcamentariasMySQL implements RepositorioOpcoesOrcamentarias {
  async listar(): Promise<OpcoesItemOrcamentario> {
    // As consultas não recebem orçamento: as opções estão disponíveis para todos.
    const resultados = await Promise.all([
      conexaoBanco.execute<LinhaOpcao[]>("SELECT nome FROM metas ORDER BY nome"),
      conexaoBanco.execute<LinhaOpcao[]>("SELECT nome FROM atividades ORDER BY nome"),
      conexaoBanco.execute<LinhaOpcao[]>("SELECT nome FROM itens_custeio ORDER BY nome"),
      conexaoBanco.execute<LinhaOpcao[]>("SELECT nome FROM setores ORDER BY nome"),
    ]);
    const [metas, atividades, itensCusteio, setores] = resultados.map(([linhas]) => linhas.map(linha => linha.nome));
    return { metas, atividades, itensCusteio, setores };
  }
}
