import { ItemOrcamentario } from "@/types/ItemOrcamentario";
import { RepositorioItemOrcamentario } from "./RepositorioItemOrcamentario";
import { conexaoBanco } from "@/lib/conexao_banco";
import type { RowDataPacket, ResultSetHeader } from "mysql2/promise";
import type { DadosNovoItemOrcamentario } from "@/types/DadosNovoItemOrcamentario";
import { ErroValidacaoItemOrcamentario } from "../regras/validar-novo-item-orcamentario";
import { PainelOrcamento } from "@/types/PainelOrcamento";
// RowDataPacket é o tipo básico de uma linha retornada por SELECT no mysql2.
// Ao estendê-lo, declaramos também os nomes e tipos das colunas desta consulta.
interface LinhaItemOrcamentario extends RowDataPacket {
  id: number;
  financiamento: string;
  periodo: string;
  meta: string;
  atividade: string;
  descricao: string;
  setor: string;
  previsto_reais: number | string;
}
export class RepositorioItemOrcamentarioMySQL implements RepositorioItemOrcamentario {

  async listarPorOrcamento(orcamentoId: string): Promise<ItemOrcamentario[]> {

    // 1. A consulta fica aqui.
    const sql = `
      SELECT
        item.id,
        orcamento.financiamento,
        orcamento.periodo,
        meta.nome AS meta,
        atividade.nome AS atividade,
        custeio.nome AS descricao,
        setor.nome AS setor,
        item.previsto_reais
      FROM itens_orcamentarios AS item
      INNER JOIN orcamentos AS orcamento ON orcamento.id = item.orcamento_id

      -- Aliases preservam o formato da resposta: a interface continua recebendo os nomes.
      INNER JOIN metas AS meta
        ON meta.id = item.meta_id
      INNER JOIN atividades AS atividade
        ON atividade.id = item.atividade_id
      INNER JOIN itens_custeio AS custeio
        ON custeio.id = item.item_custeio_id
      INNER JOIN setores AS setor
        ON setor.id = item.setor_id
      -- Antes usava financiamento e período; agora usa diretamente a chave estrangeira.
      WHERE item.orcamento_id = ?
      ORDER BY item.id
    `;

    // 2. Aqui executamos a consulta.
    const [linhas] = await conexaoBanco.execute<LinhaItemOrcamentario[]>(
    sql,
    [orcamentoId]
    );

    // 3. Depois transformamos e retornamos as linhas.
    return linhas.map((linha) => ({
    id: String(linha.id),
    financiamento: linha.financiamento,
    periodo: linha.periodo,
    meta: linha.meta,
    atividade: linha.atividade,
    descricao: linha.descricao,
    setor: linha.setor,
    previstoReais: Number(linha.previsto_reais),
    contratadoReais: 0,
    pagoReais: 0,
    }));
  }

  async listarOrcamentos(): Promise<PainelOrcamento[]> {
    const sql = `
      SELECT
        orcamento.id,
        orcamento.financiamento,
        orcamento.periodo
      FROM orcamentos AS orcamento
      ORDER BY orcamento.id
    `;

    const [linhas] = await conexaoBanco.execute<RowDataPacket[]>(sql);

    return linhas.map((linha) => ({
      id: String(linha.id),
      financiamento: linha.financiamento,
      periodo: linha.periodo,
    }));
  }

  async buscarOrcamentoPorId(id: string): Promise<PainelOrcamento | null> {
    // Antes o ID era procurado no arquivo fixo; agora a consulta usa o ID do banco.
    const [linhas] = await conexaoBanco.execute<RowDataPacket[]>(
      "SELECT id, financiamento, periodo FROM orcamentos WHERE id = ?",
      [id]
    );
    const linha = linhas[0];
    return linha ? {
      id: String(linha.id),
      financiamento: linha.financiamento,
      periodo: linha.periodo,
    } : null;
  }


  async inserirItemOrcamentario(item: DadosNovoItemOrcamentario): Promise<ItemOrcamentario> {
    // Reserva uma conexão: INSERT e leitura precisam participar da mesma transação.
    const conexao = await conexaoBanco.getConnection();

    try {
      // Ou todas as etapas terminam, ou desfazemos a inserção caso uma etapa falhe.
      await conexao.beginTransaction();

      // Os nomes continuam vindo do formulário; cada nome agora tem um ID global único.
      // Nenhuma opção é restrita ao orçamento. Só o item pertence ao orçamento escolhido.
      const sql = `
        INSERT INTO itens_orcamentarios
          (orcamento_id, meta_id, atividade_id, item_custeio_id, setor_id, previsto_reais)
        SELECT ?, meta.id, atividade.id, custeio.id, setor.id, ?
        FROM metas AS meta
        CROSS JOIN atividades AS atividade
        CROSS JOIN itens_custeio AS custeio
        CROSS JOIN setores AS setor
        WHERE meta.nome = ? AND atividade.nome = ? AND custeio.nome = ? AND setor.nome = ?
      `;

      // INSERT devolve informações da operação: insertId e affectedRows, não linhas de itens.
      // Os valores substituem os ?, sem concatenar entradas do usuário no SQL.
      const [resultado] = await conexao.execute<ResultSetHeader>(sql, [
        item.orcamentoId,
        item.previstoReais,
        item.meta,
        item.atividade,
        item.descricao,
        item.setor,
      ]);

      // Se qualquer opção não existe nos cadastros globais, o SELECT não encontra a combinação.
      if (resultado.affectedRows !== 1) {
        throw new ErroValidacaoItemOrcamentario(
          "Meta, atividade, item de custeio e setor devem existir nos cadastros."
        );
      }

      // Busca somente o registro criado. O JOIN traz financiamento e período do orçamento.
      // Assim devolvemos os dados realmente persistidos, inclusive o valor DECIMAL do banco.
      const [linhas] = await conexao.execute<LinhaItemOrcamentario[]>(`
        SELECT item.id, orcamento.financiamento, orcamento.periodo,
          meta.nome AS meta, atividade.nome AS atividade, custeio.nome AS descricao,
          setor.nome AS setor, item.previsto_reais
        FROM itens_orcamentarios AS item
        INNER JOIN orcamentos AS orcamento ON orcamento.id = item.orcamento_id

        -- Aliases preservam os nomes esperados pela interface.
        INNER JOIN metas AS meta
          ON meta.id = item.meta_id
        INNER JOIN atividades AS atividade
          ON atividade.id = item.atividade_id
        INNER JOIN itens_custeio AS custeio
          ON custeio.id = item.item_custeio_id
        INNER JOIN setores AS setor
          ON setor.id = item.setor_id
        WHERE item.id = ?
      `, [resultado.insertId]);

      const linha = linhas[0];
      if (!linha) {
        throw new Error("Não foi possível recuperar o item inserido.");
      }

      const itemSalvo: ItemOrcamentario = {
        id: String(linha.id),
        financiamento: linha.financiamento,
        periodo: linha.periodo,
        meta: linha.meta,
        atividade: linha.atividade,
        descricao: linha.descricao,
        setor: linha.setor,
        previstoReais: Number(linha.previsto_reais),
        // Estes totais ainda não têm tabelas próprias e não fazem parte do INSERT.
        contratadoReais: 0,
        pagoReais: 0,
      };

      await conexao.commit(); // Confirma a gravação antes de retornar o item.
      return itemSalvo;
    } catch (erro) {
      await conexao.rollback(); // Desfaz a operação e deixa o chamador tratar o erro.
      throw erro;
    } finally {
      conexao.release(); // Devolve a conexão ao pool, inclusive em caso de erro.
    }
  }
}



