import { orcamento, paineisOrcamento } from "@/data/orcamento";
import type { ItemOrcamentario } from "@/types/ItemOrcamentario";
import type { RepositorioItemOrcamentario } from "./RepositorioItemOrcamentario";
import { PainelOrcamento } from "@/types/PainelOrcamento";
import type { DadosNovoItemOrcamentario } from "@/types/DadosNovoItemOrcamentario";

export class RepositorioItemOrcamentarioMemoria implements RepositorioItemOrcamentario {
  // Cada instância mantém sua lista, sem alterar o arquivo de dados de exemplo.
  private itens = orcamento.map((item) => ({ ...item }));

  async inserirItemOrcamentario(item: DadosNovoItemOrcamentario): Promise<ItemOrcamentario> {
    const painel = await this.buscarOrcamentoPorId(item.orcamentoId);
    if (!painel) throw new Error("Orçamento não encontrado.");

    const itemSalvo: ItemOrcamentario = {
      id: crypto.randomUUID(),
      financiamento: painel.financiamento,
      periodo: painel.periodo,
      meta: item.meta,
      atividade: item.atividade,
      descricao: item.descricao,
      setor: item.setor,
      previstoReais: item.previstoReais,
      contratadoReais: 0,
      pagoReais: 0,
    };
    this.itens.push(itemSalvo);
    return { ...itemSalvo };
  }
  async buscarOrcamentoPorId(id: string): Promise<PainelOrcamento | null> {
    const painel = paineisOrcamento.find((painel) => painel.id === id);
    return painel ? { ...painel } : null;
  }
  async listarPorOrcamento(orcamentoId: string): Promise<ItemOrcamentario[]> {
    const painel = await this.buscarOrcamentoPorId(orcamentoId);
    if (!painel) return [];

    const itens = this.itens.filter((item) => {
      return item.financiamento === painel.financiamento && item.periodo === painel.periodo;
    });

    // Devolve cópias para não permitir alterações nos dados simulados pela referência retornada.
    return itens.map((item) => ({ ...item }));
  }

  async listarOrcamentos(): Promise<PainelOrcamento[]> {
    const orcamentos: PainelOrcamento[] = [];

    for (const item of orcamento) {
      const existente = orcamentos.find(
        (o) => o.financiamento === item.financiamento && o.periodo === item.periodo
      );

      if (!existente) {
        orcamentos.push({
          id: item.id,
          financiamento: item.financiamento,
          periodo: item.periodo,
        });
      }
    }

    return orcamentos;
  }
}
