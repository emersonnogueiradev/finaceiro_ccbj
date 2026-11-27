import { useEffect, useRef, useState, type SubmitEvent } from "react";
import type { ItemOrcamentario } from "@/types/ItemOrcamentario";
import type { OpcoesItemOrcamentario } from "@/types/OpcoesItemOrcamentario";
import type { PainelOrcamento } from "@/types/PainelOrcamento";
import type { DadosNovoItemOrcamentario } from "@/types/DadosNovoItemOrcamentario";
interface FormularioItemOrcamentarioProps {
  aoCancelar: () => void;
  aoAdicionar: (itens: ItemOrcamentario) => void;
  painelOrcamento: PainelOrcamento;
}

const estiloCampo = "mt-2 w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2.5 text-sm text-zinc-100 outline-none focus:border-teal-400 focus:ring-2 focus:ring-teal-400/20";




export default function FormularioItemOrcamentario({ aoCancelar, aoAdicionar, painelOrcamento  }: FormularioItemOrcamentarioProps) {
  const [erro, setErro] = useState("");

  // Antes as opções vinham de uma configuração fixa por orçamento.
  // Agora vêm dos quatro cadastros compartilhados, sem filtro de orçamento.
  const [opcoes, setOpcoes] = useState<OpcoesItemOrcamentario | null>(null);
  const [erroOpcoes, setErroOpcoes] = useState("");
  const [tentativaOpcoes, setTentativaOpcoes] = useState(0);
  const podeCadastrar = Boolean(opcoes && Object.values(opcoes).every(lista => lista.length > 0));

  useEffect(() => {
    let ignorarResposta = false;
    const controlador = new AbortController();
    async function buscarOpcoes() {
      try {
        const resposta = await fetch("/api/opcoes-orcamentarias", { signal: controlador.signal });
        if (!resposta.ok) throw new Error("Não foi possível carregar as opções de cadastro.");
        const dados: OpcoesItemOrcamentario = await resposta.json();
        const listas = [dados?.metas, dados?.atividades, dados?.itensCusteio, dados?.setores];
        if (!listas.every(lista => Array.isArray(lista) && lista.every(nome => typeof nome === "string"))) {
          throw new Error("As opções recebidas estão em um formato inesperado.");
        }
        if (!ignorarResposta) setOpcoes(dados);
      } catch (erro) {
        if (!ignorarResposta) setErroOpcoes(erro instanceof Error ? erro.message : "Não foi possível carregar as opções.");
      }
    }
    buscarOpcoes();
    return () => { ignorarResposta = true; controlador.abort(); };
  }, [tentativaOpcoes]);

  // Enquanto aguardamos a API, bloqueamos novos envios para evitar cadastros duplicados por clique.
  const [enviando, setEnviando] = useState(false);
  const envioEmAndamento = useRef(false);

  async function enviarFormulario(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    if (envioEmAndamento.current) return;
    setErro("");
    if (!podeCadastrar || erroOpcoes) {
      setErro("Aguarde o carregamento das opções de cadastro.");
      return;
    }

    const formulario = event.currentTarget;
    const campos = new FormData(formulario);
    const meta = String(campos.get("meta") ?? "").trim();
    const atividade = String(campos.get("atividade") ?? "").trim();
    const descricao = String(campos.get("descricao_item_custeio") ?? "").trim();
    const setor = String(campos.get("setor") ?? "").trim();
    const valorDigitado = String(campos.get("valor_previsto") ?? "").trim();

    if (!meta || !atividade || !descricao || !setor) {
      setErro("Preencha todos os campos com um valor válido.");
      return;
    }

    // Aceita números sem pontos e até duas casas após a vírgula.
    if (!/^\d+(,\d{1,2})?$/.test(valorDigitado)) {
      setErro("Digite sem pontos, como 15000 ou 15000,45.");
      return;
    }

    // Troca a vírgula decimal para ler o valor em reais.
    const previstoReais = Number(valorDigitado.replace(",", "."));

    if (!Number.isFinite(previstoReais) || previstoReais > 9999999999.99) {
      setErro("O valor previsto é muito alto. Informe um valor menor.");
      return;
    }


    // Antes criávamos um ItemOrcamentario completo com ID aleatório no navegador.
    // Agora enviamos apenas os dados do cadastro: o banco gera o ID e a API devolve o item salvo.
    const novoItem: DadosNovoItemOrcamentario = {
      orcamentoId: painelOrcamento.id,
      meta,
      atividade,
      descricao,
      setor,
      previstoReais,
    };

    envioEmAndamento.current = true;
    setEnviando(true);

    try {
      // await espera a resposta; chamar fetch sem await não confirma que o cadastro terminou.
      const resposta = await fetch("/api/itens-orcamentarios", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(novoItem),
      });

      // fetch não lança erro automaticamente para status 400/500: precisamos conferir o ok.
      if (!resposta.ok) {
        const falha = await resposta.json().catch(() => null);
        setErro(typeof falha?.mensagem === "string" ? falha.mensagem : "Não foi possível cadastrar o item.");
        return; // Mantém o formulário preenchido e aberto para correção.
      }

      const itemSalvo: ItemOrcamentario = await resposta.json();
      // Se o usuário mudou de orçamento enquanto salvava, não adiciona o item à outra tela.
      if (!formulario.isConnected) return;

      // Só após a confirmação: limpa os campos e avisa a página, que atualiza a tabela,
      // fecha o modal e mostra sucesso. Não geramos outro ID nem montamos outro item local.
      formulario.reset();
      aoAdicionar(itemSalvo);
    } catch {
      // Falha de rede ou de leitura da resposta: preserva os campos e não anuncia sucesso.
      setErro("Não foi possível confirmar o cadastro. Confira a conexão e a listagem antes de tentar novamente.");
    } finally {
      envioEmAndamento.current = false;
      setEnviando(false); // Libera o botão tanto no sucesso quanto na falha.
    }
  }

  return (

    <form
      className="mt-6 rounded-2xl border border-zinc-800 bg-zinc-900 p-5"
      onSubmit={enviarFormulario}
      aria-busy={enviando || (!opcoes && !erroOpcoes)}
      aria-labelledby="titulo-novo-item"
    >
      <h2 id="titulo-novo-item" className="text-xl font-semibold text-zinc-100">
        Novo item de custeio
      </h2>
      <p className="mt-2 text-sm text-zinc-400">Todos os campos são obrigatórios.</p>

      {!opcoes && !erroOpcoes && <p role="status" className="mt-3 text-sm text-zinc-400">Carregando opções...</p>}
      {erroOpcoes && (
        <div role="alert" className="mt-3 text-sm text-red-400">
          <p>{erroOpcoes}</p>
          <button type="button" onClick={() => { setErroOpcoes(""); setTentativaOpcoes(atual => atual + 1); }} className="mt-2 underline">
            Tentar novamente
          </button>
        </div>
      )}
      {opcoes && !podeCadastrar && <p role="alert" className="mt-3 text-sm text-amber-200">Cadastre pelo menos uma meta, atividade, item de custeio e setor para adicionar itens.</p>}

      {/* Impede alterar os campos enquanto o cadastro enviado está sendo processado. */}
      <fieldset disabled={enviando || !podeCadastrar} className="mt-6 grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="meta" className="text-sm font-medium text-zinc-300">Meta</label>
          <select id="meta" name="meta" defaultValue="" required className={estiloCampo}>
            <option value="" disabled>Selecione uma meta</option>
            {opcoes?.metas.map((meta) => (
              <option key={meta} value={meta}>
                {meta}
              </option>
            ))}
          </select>

        </div>
        <div>
          <label htmlFor="atividade" className="text-sm font-medium text-zinc-300">Atividade</label>
          <select id="atividade" name="atividade" defaultValue="" required className={estiloCampo}>
            <option value="" disabled>Selecione uma atividade</option>
            {opcoes?.atividades.map((atividade) => (
              <option key={atividade} value={atividade}>
                {atividade}
              </option>
            ))}
          </select>
        </div>
        <div className="sm:col-span-2">
          <label htmlFor="descricao-item-custeio" className="text-sm font-medium text-zinc-300">Descrição do item de custeio</label>
          <select id="descricao-item-custeio" name="descricao_item_custeio" defaultValue="" required className={estiloCampo}>
            <option value="" disabled>Selecione um item de custeio</option>
            {opcoes?.itensCusteio.map((descricao) => (
              <option key={descricao} value={descricao}>
                {descricao}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="setor" className="text-sm font-medium text-zinc-300">Setor</label>
          <select id="setor" name="setor" defaultValue="" required className={estiloCampo}>
            <option value="" disabled>Selecione um setor</option>
            {opcoes?.setores.map((setor) => (
              <option key={setor} value={setor}>
                {setor}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="valor-previsto" className="text-sm font-medium text-zinc-300">Valor previsto (R$)</label>
          <input id="valor-previsto" name="valor_previsto" type="text" inputMode="decimal" placeholder="Ex.: 15000,45" required className={estiloCampo} />
        </div>
      </fieldset>

      <p id="aviso-cadastro" className="mt-5 text-sm text-zinc-400">
        O item será salvo no orçamento selecionado após a confirmação do cadastro.
      </p>
      {erro && <p role="alert" className="mt-4 text-sm text-red-400">{erro}</p>}
      <div className="mt-6 flex justify-end gap-3">
        <button type="button" disabled={enviando} onClick={aoCancelar} className="rounded-lg border border-zinc-700 px-4 py-2 text-sm font-medium text-zinc-200 hover:bg-zinc-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-400">
          Cancelar
        </button>
        <button type="submit" disabled={enviando || !podeCadastrar || Boolean(erroOpcoes)} aria-describedby="aviso-cadastro" className="rounded-lg bg-teal-500 px-4 py-2 text-sm font-semibold text-zinc-950 hover:bg-teal-400 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-400">
          {enviando ? "Salvando..." : "Adicionar item"}
        </button>
      </div>
    </form>
  );
}
