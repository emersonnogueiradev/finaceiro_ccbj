export default function SelecioneOrcamento() {
  return (
    <section className="flex min-h-[65vh] items-center justify-center px-6 py-12" aria-labelledby="titulo-selecao-orcamento">
      <div className="w-full max-w-lg rounded-2xl border border-zinc-800 bg-zinc-900/60 p-8 text-center sm:p-10">
        <div className="mx-auto mb-6 flex h-14 w-14 items-center justify-center rounded-2xl border border-teal-400/20 bg-teal-400/10 text-teal-300">
          <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="h-7 w-7">
            <rect x="3" y="4" width="18" height="16" rx="2" />
            <path d="M9 4v16M13 9h4M13 13h4" />
          </svg>
        </div>
        <p className="text-xs font-medium uppercase tracking-widest text-teal-300">Para começar</p>
        <h1 id="titulo-selecao-orcamento" className="mt-3 text-2xl font-semibold tracking-tight text-zinc-100">Qual orçamento vamos acompanhar?</h1>
        <p className="mt-4 text-sm leading-6 text-zinc-400">
          Escolha o financiamento e o período no menu para visualizar o custeio e os valores disponíveis.
        </p>
        <a href="#orcamento" className="mt-7 inline-flex items-center gap-2 rounded-lg border border-zinc-700 px-4 py-2.5 text-sm font-medium text-zinc-200 hover:border-teal-400 hover:text-teal-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-400">
          Ir para a seleção <span aria-hidden="true">↗</span>
        </a>
      </div>
    </section>
  );
}
