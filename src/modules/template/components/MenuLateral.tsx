'use client'
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import type { PainelOrcamento } from "@/types/PainelOrcamento";
export default function MenuLateral() {
  const router = useRouter();


  const parametros = useSearchParams();
  const idOrcamento = parametros.get("orcamento") ?? "";

  const [paineisOrcamento, setPaineisOrcamento] =useState<PainelOrcamento[]>([]);
  // A lista começa vazia enquanto a API responde; isso não significa ausência de orçamentos.
  const [carregandoOrcamentos, setCarregandoOrcamentos] = useState(true);
  const [erroOrcamentos, setErroOrcamentos] = useState("");
  const [tentativa, setTentativa] = useState(0);
  const painelSelecionado = paineisOrcamento.find((painel) => painel.id === idOrcamento);
  const temOrcamento = Boolean(painelSelecionado);

  function selecionarOrcamento(idSelecionado: string) {
    const destino = `/orcamento?orcamento=${idSelecionado}`;
    router.push(destino);
  }

  useEffect(() => {
    let ignorarResposta = false;
    const controlador = new AbortController();

    async function buscarOrcamentos() {
      try {
        const resposta = await fetch("/api/orcamentos", { signal: controlador.signal });

        if (!resposta.ok) {
          throw new Error("Não foi possível consultar os orçamentos.");
        }

        const orcamentos: PainelOrcamento[] = await resposta.json();

        if (!ignorarResposta) {
          setPaineisOrcamento(orcamentos);
        }
      } catch (erro) {
        if (!ignorarResposta) {
          setErroOrcamentos("Não foi possível carregar os orçamentos.");
          console.error("Falha ao buscar /api/orcamentos:", erro);
        }
      } finally {
        if (!ignorarResposta) setCarregandoOrcamentos(false);
      }
    }

    buscarOrcamentos();

    return () => {
      ignorarResposta = true;
      controlador.abort(); // Cancela a busca se este menu for desmontado.
    };
  }, [tentativa]); // O botão de nova tentativa repete a busca sem recarregar a página.

  function tentarNovamente() {
    setErroOrcamentos("");
    setCarregandoOrcamentos(true);
    setTentativa((atual) => atual + 1);
  }
  return (
    <aside className="min-w-0 w-full shrink-0 border-b border-zinc-800 bg-zinc-950 p-5 md:sticky md:top-0 md:h-screen md:w-77 md:border-r md:border-b-0">
      <p className="text-lg font-semibold text-zinc-100">STATUS DE PAGAMENTO CCBJ</p>
      <p className="mt-1 text-xs text-zinc-500">Protótipo de navegação</p>

      <nav aria-label="Menu principal" className="mt-8">
        <label htmlFor="orcamento" className="mb-2 block text-sm font-medium text-zinc-300">Orçamento</label>

        <select id="orcamento" disabled={carregandoOrcamentos || Boolean(erroOrcamentos) || paineisOrcamento.length === 0} aria-busy={carregandoOrcamentos} value={temOrcamento ? idOrcamento : ""} aria-describedby={temOrcamento ? "resumo-orcamento" : "orientacao-orcamento"} className={`block w-full min-w-0 max-w-full truncate rounded-lg border border-zinc-700 bg-zinc-900 px-3 py-2.5 text-sm
        text-zinc-100 outline-none focus:border-teal-400 focus:ring-2 focus:ring-teal-400/20 ${temOrcamento ? "" : "border-teal-400 ring-2 ring-teal-400/20"}`}
          onChange={(event) => selecionarOrcamento(event.target.value)}>
          <option value="" disabled>
            {carregandoOrcamentos
              ? "Carregando orçamentos..."
              : erroOrcamentos
                ? "Falha ao carregar"
                : paineisOrcamento.length === 0
                  ? "Nenhum orçamento cadastrado"
                  : "Selecione um orçamento"}
          </option>          
          {paineisOrcamento.map((painel) => (
            <option key={painel.id} value={painel.id} className="bg-zinc-800">
              {painel.financiamento} — {painel.periodo}
            </option>
          ))}
        </select>
        {carregandoOrcamentos && (
          <p role="status" className="mt-2 text-xs text-zinc-400">Buscando os orçamentos...</p>
        )}
        {erroOrcamentos && (
          <div role="alert" className="mt-3 text-xs text-amber-200">
            <p>{erroOrcamentos}</p>
            <button type="button" onClick={tentarNovamente} className="mt-2 rounded border border-amber-300/40 px-3 py-2 hover:bg-amber-300/10">
              Tentar novamente
            </button>
          </div>
        )}
        {painelSelecionado && (
          <p id="resumo-orcamento" className="mt-3 mb-6 wrap-break-word text-xs leading-5 text-zinc-400">
            {painelSelecionado.financiamento}
            <span className="mt-1 block font-medium text-zinc-400">
              {painelSelecionado.periodo}
            </span>
          </p>
        )}
        {!temOrcamento && !carregandoOrcamentos && !erroOrcamentos && paineisOrcamento.length > 0 && (
          <p id="orientacao-orcamento" className="mt-2 mb-6 flex items-start gap-2 text-xs leading-5 text-teal-300">
            <span aria-hidden="true">↑</span>
            Selecione um orçamento para começar.
          </p>
        )}
        <ul className="space-y-2 text-sm">
          <li>
            <Link
              href={
                idOrcamento
                  ? `/orcamento?orcamento=${idOrcamento}`
                  : "/orcamento"
              }
              className="block rounded-lg px-3 py-2.5 text-zinc-200 hover:bg-zinc-800"
            >
              Orçamento
            </Link>
          </li>

          <li>
            <Link
              href={
                idOrcamento
                  ? `/processos?orcamento=${idOrcamento}`
                  : "/processos"
              }
              className="block rounded-lg px-3 py-2.5 text-zinc-200 hover:bg-zinc-800"
            >
              Processos
            </Link>
          </li>

          {["Bolsistas", "Compras"].map((opcao) => (
            <li
              key={opcao}
              className="flex justify-between px-3 py-2.5 text-zinc-500"
            >
              <span>{opcao}</span>
              <span className="text-xs">Em breve</span>
            </li>
          ))}
        </ul>
      </nav>
    </aside>
  );
}
