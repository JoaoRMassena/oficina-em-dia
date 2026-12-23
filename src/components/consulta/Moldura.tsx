import type { ReactNode } from 'react';
import { ArrowLeft } from 'lucide-react';
import { Marca } from '../objetos/Marca';

export interface Volta {
  isWorkshopSignedIn: boolean;
  onBackToWorkshop: () => void;
}

/** Barra curta e rodapé: quem abre o link não precisa de conta nem de menu. */
export function Moldura({ volta, oficina, children }: { volta: Volta; oficina?: string; children: ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col">
      <header className="bg-petroleo text-superficie">
        <div className="mx-auto flex min-h-14 max-w-2xl items-center justify-between gap-3 px-4 py-2">
          <span className="flex min-w-0 items-center gap-2.5">
            <Marca invertida className="h-8 w-8" />
            <span className="min-w-0 break-words font-display text-2xl font-bold leading-tight">
              {oficina ?? 'Oficina em Dia'}
            </span>
          </span>
          {volta.isWorkshopSignedIn && (
            <button type="button" onClick={volta.onBackToWorkshop} className="inline-flex min-h-11 shrink-0 cursor-pointer items-center gap-1 text-sm font-medium">
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              Painel
            </button>
          )}
        </div>
      </header>
      <main className="mx-auto w-full max-w-2xl flex-1 px-4 pb-10 pt-5">{children}</main>
      <footer className="border-t border-linha">
        <p className="mx-auto max-w-2xl px-4 py-4 text-sm text-apoio">
          Esta página não pede senha, cartão nem pagamento. Quem tiver este link vê o orçamento e pode responder por você: não repasse.
          <span className="mt-1 block">Feito com Oficina em Dia.</span>
        </p>
      </footer>
    </div>
  );
}
