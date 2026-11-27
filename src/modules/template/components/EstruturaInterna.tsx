import type { ReactNode } from "react";
import { Suspense } from "react";
import MenuLateral from "./MenuLateral";

interface EstruturaInternaProps {
  children: ReactNode;
}

export default function EstruturaInterna({ children }: EstruturaInternaProps) {
  return (
    <div className="flex min-h-screen w-full flex-col md:flex-row">
      {/* O menu lê a URL com useSearchParams. Este limite separa sua inicialização da página. */}
      <Suspense fallback={
        <aside aria-busy="true" className="w-full shrink-0 border-b border-zinc-800 bg-zinc-950 p-5 md:h-screen md:w-77 md:border-r md:border-b-0">
          <p role="status" className="text-sm text-zinc-400">Preparando menu...</p>
        </aside>
      }>
        <MenuLateral />
      </Suspense>
      <main className="min-w-0 flex-1">
        {/* A página também lê a URL; sua espera não deve envolver o menu inteiro. */}
        <Suspense fallback={<p role="status" className="p-6 text-zinc-300">Preparando página...</p>}>
          {children}
        </Suspense>
      </main>
    </div>
  );
}
