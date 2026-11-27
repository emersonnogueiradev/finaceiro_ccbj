'use client'
import FormularioItemOrcamentario from "@/modules/orcamento/components/FormularioItemOrcamentario";
import SelecioneOrcamento from "@/modules/orcamento/components/SelecioneOrcamento";
import FiltroCusteio from "@/modules/orcamento/components/FiltroCusteio";
import FiltroMeta from "@/modules/orcamento/components/FiltroMeta";
import FiltroAtividade from "@/modules/orcamento/components/FiltroAtividade";
import FiltroSetor from "@/modules/orcamento/components/FiltroSetor";
import TabelaOrcamento from "@/modules/orcamento/components/TabelaOrcamentos";
import type { OrcamentoComItens } from "@/types/OrcamentoComItens";
import type { PainelOrcamento } from "@/types/PainelOrcamento"; 
import { useEffect, useRef, useState } from "react";
import { formatarMoeda } from "@/lib/formatar-moeda";
import type { ItemOrcamentario } from "@/types/ItemOrcamentario";
import { useSearchParams } from "next/navigation";

export default function PaginaOrcamento() {
    // LEITURA DESTE ARQUIVO: o corpo da função executa de cima para baixo em cada renderização.
    // Os estados são preservados. Efeitos executam após a atualização da tela, não nesta sequência.
    // Declarar um manipulador de evento não o executa; ele será chamado quando o evento acontecer.

    // 1. ENTRADA: a URL identifica o orçamento. O menu muda a URL, não passa seus estados à página.
    const parametros = useSearchParams();
    const idOrcamento = parametros.get("orcamento");

    // 2. MEMÓRIA: valores iniciais usados na montagem; nas próximas renderizações, React mantém o estado.
    // Estes dois estados são preenchidos pelas respostas da API, não por arquivos de dados fixos.
    const [painelSelecionado, setPainelSelecionado] = useState<PainelOrcamento | null>(null);
    const [itensOrcamentarios, setItensOrcamentarios] = useState<ItemOrcamentario[]>([]);
    const [erroCarregamento, setErroCarregamento] = useState("");
    const [mensagemSucesso, setMensagemSucesso] = useState("");
    const [metaSelecionada, setMetaSelecionada] = useState("");
    const [atividadeSelecionada, setAtividadeSelecionada] = useState("");
    const [setorSelecionado, setSetorSelecionado] = useState("");
    const [itemSelecionado, setItemSelecionado] = useState("");
    const [orcamentoAnterior, setOrcamentoAnterior] = useState(idOrcamento);
    const dialogRef = useRef<HTMLDialogElement>(null); // Referência ao elemento dialog, sem provocar renderização.

    // 3. TROCA DE ORÇAMENTO: preserva o comportamento já existente de limpar filtros e dados anteriores.
    // Esta condição não é um efeito: na troca, agenda os estados e React repete a renderização antes de atualizar os filhos.
    if (orcamentoAnterior !== idOrcamento) {
      setOrcamentoAnterior(idOrcamento);
      setMetaSelecionada("");
      setAtividadeSelecionada("");
      setSetorSelecionado("");
      setItemSelecionado("");
      setPainelSelecionado(null);
      setItensOrcamentarios([]);
      setErroCarregamento("");
      setMensagemSucesso("");
    }

    // 4. EFEITO DE BUSCA: registra o trabalho para depois da atualização da tela.
    // Executa na montagem e novamente quando idOrcamento muda; não a cada mudança de filtro.
    useEffect(() => {
      if (!idOrcamento) return;

      const idConsulta = idOrcamento;
      let ignorarResposta = false;

      async function buscarOrcamentoEItens() {
        try {
          // Antes: duas requisições e leitura do JSON dos itens como um vetor direto.
          // Agora: uma requisição retorna { orcamento, itens }; cada parte vai para seu estado.
          const resposta = await fetch(
            `/api/itens-orcamentarios?orcamento=${encodeURIComponent(idConsulta)}`
          );

          if (!resposta.ok) {
            throw new Error(
              resposta.status === 404
                ? "Orçamento não encontrado. Selecione outro orçamento no menu."
                : "Não foi possível carregar o orçamento. Tente atualizar a página."
            );
          }

          const dados: OrcamentoComItens = await resposta.json();

          // Tipar o JSON não transforma seu conteúdo. Conferimos o formato antes de alterar os estados.
          if (!dados || !dados.orcamento || dados.orcamento.id !== idConsulta || !Array.isArray(dados.itens)) {
            throw new Error("A API retornou um formato de orçamento inesperado.");
          }

          if (!ignorarResposta) {
            setPainelSelecionado(dados.orcamento);
            setItensOrcamentarios(dados.itens); // Somente o vetor; nunca o objeto inteiro da resposta.
          }
        } catch (erro) {
          if (!ignorarResposta) {
            setErroCarregamento(erro instanceof Error ? erro.message : "Não foi possível carregar o orçamento.");
          }
        }
      }

      buscarOrcamentoEItens(); // Declarar a função acima não a executa; esta chamada inicia a busca.

      return () => {
        ignorarResposta = true; // Descarta uma resposta antiga se o ID mudar ou a página desmontar.
      };
    }, [idOrcamento]);

    // 5. EFEITO DA MENSAGEM: independente da busca; remove o aviso após quatro segundos.
    useEffect(() => {
      if (!mensagemSucesso) return;

      const temporizador = setTimeout(() => {
        setMensagemSucesso("");
      }, 4000);

      return () => clearTimeout(temporizador);
    }, [mensagemSucesso]);

    // 6. DADOS DERIVADOS: recalculados durante cada renderização, com os estados atuais.
    // A API já selecionou o orçamento; aqui só aplicamos os filtros escolhidos na tela.
    const itensDoPainel = itensOrcamentarios;

    const metas = [...new Set(itensDoPainel.map((item) => item.meta))];
    const atividades = [...new Set(itensDoPainel.map((item) => item.atividade))];

    const setores = [...new Set(itensDoPainel.map((item) => item.setor))]; // Setores que veio da tabela e serão disponibilizados no filtro
    const descricoes = [...new Set(itensDoPainel.map((item) => item.descricao))]; // Descrições que veio da tabela e serão disponibilizados no filtro

    const itensFiltrados = itensDoPainel.filter((item) => {
      const correspondeSetor = setorSelecionado === "" || item.setor === setorSelecionado;
      const correspondeItem = itemSelecionado === "" || item.descricao === itemSelecionado;
      const correspondeMeta = metaSelecionada === "" || item.meta === metaSelecionada;
      const correspondeAtividade = atividadeSelecionada === "" || item.atividade === atividadeSelecionada;
      return correspondeSetor && correspondeItem && correspondeMeta && correspondeAtividade;
    });//itens exibidos passaram pelo filtro os itens filtrados será o dado a ser exibido na tabela

    const totalPrevisto = itensFiltrados.reduce((total, item) => {
      return Number((total + item.previstoReais).toFixed(2));
    }, 0);//Calcula o total previsto

    // 7. EVENTO: esta função fica definida; o formulário a chama ao enviar um novo item.
    // O formulário chama esta função após o POST: o item já está salvo no banco.
    // Aqui apenas atualizamos a tela, fechamos o dialog e mostramos sucesso.
    function adicionarItem(novoItem: ItemOrcamentario) {
      setItensOrcamentarios((itensAnteriores) => [
        ...itensAnteriores,
        novoItem,
      ]);
      dialogRef.current?.close();
      setMensagemSucesso("Item de custeio adicionado com sucesso.");
    }

    // 8. SAÍDA: escolhe o que mostrar nesta renderização. O return não impede um efeito já registrado.
    // Todos os hooks ficam acima destes retornos: eles precisam ser chamados na mesma ordem.
    if (!idOrcamento) {
      return <SelecioneOrcamento />;
    }
    if (erroCarregamento) {
      return <p role="alert" className="m-6 rounded-lg border border-red-400/30 bg-red-400/10 p-4 text-red-200">{erroCarregamento}</p>;
    }
    if (!painelSelecionado) {
      return <p role="status" className="p-6 text-zinc-300">Carregando orçamento...</p>;
    }

    // 9. PAINEL: JSX descreve os componentes que React renderiza com os dados atuais.
  return (

    <section className="mx-auto w-full max-w-7xl px-4 py-10 sm:px-6 sm:py-14">
      <h1 className="text-3xl font-semibold tracking-tight text-zinc-50 sm:text-3xl">Painel de orçamento</h1>
      <p className="mt-3 text-1xl text-zinc-300">
        {painelSelecionado?.financiamento} — {painelSelecionado?.periodo}
      </p>
      {/* Componentes importados: recebem opções e estados; aoSelecionar atualiza o estado desta página. */}
      <div className="mt-8 grid grid-cols-1 items-end gap-6 rounded-2xl border border-zinc-800 bg-zinc-900/70 p-5 sm:grid-cols-2 xl:grid-cols-4">
        <FiltroMeta metas={metas} valor={metaSelecionada} aoSelecionar={setMetaSelecionada} />
        <FiltroAtividade atividades={atividades} valor={atividadeSelecionada} aoSelecionar={setAtividadeSelecionada} />
        <FiltroSetor setores={setores} valor={setorSelecionado} aoSelecionar={setSetorSelecionado}/>
        <FiltroCusteio descricoes={descricoes} valor={itemSelecionado} aoSelecionar={setItemSelecionado}/>

        <p className="text-sm text-zinc-400 sm:col-span-2 xl:col-span-4 text-center">
          Total previsto da seleção
          <span className="mt-1 block text-2xl font-semibold tracking-tight text-zinc-50 tabular-nums">
            {formatarMoeda(totalPrevisto)}
          </span>
        </p>

      </div>
      {/* O botão apenas abre o dialog pela referência; não faz uma requisição. */}
      {/* Todos os orçamentos usam os cadastros globais carregados pelo formulário. */}
        <div className="mt-6 flex justify-end">
          <button type="button" onClick={() => dialogRef.current?.showModal()}
            aria-label="Adicionar item de custeio" title="Adicionar item de custeio"
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-zinc-700 bg-zinc-900 text-zinc-300 transition-colors hover:border-teal-400 hover:bg-zinc-800 hover:text-teal-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-400">
            <span aria-hidden="true" className="text-2xl leading-none">+</span>
          </button>
        </div>
      {mensagemSucesso && (
        <p role="status" className="mt-4 w-full max-w-full rounded-lg border border-green-900 bg-green-400 px-4 py-3 text-sm font-medium text-amber-950 shadow-sm">
          {mensagemSucesso}
        </p>   
      )}      
      {/* TabelaOrcamentos.tsx recebe as linhas já filtradas e cuida da apresentação. */}
      <TabelaOrcamento itens={itensFiltrados}/>

      <dialog key={idOrcamento} ref={dialogRef}  className="
        fixed inset-0 m-auto
        max-h-[90dvh] w-[calc(100%-2rem)] max-w-xl
        overflow-y-auto rounded-2xl
        border border-zinc-700 bg-zinc-900 p-0 text-zinc-100
        backdrop:bg-black/60
      ">
        {/* O formulário recebe o orçamento e busca suas opções globais; aoAdicionar chama adicionarItem desta página. */}
        <FormularioItemOrcamentario painelOrcamento={painelSelecionado} aoAdicionar={adicionarItem} aoCancelar={() => (dialogRef.current?.close())} />
      </dialog>

  </section>
  );
}

