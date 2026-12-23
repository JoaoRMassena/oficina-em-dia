import { separarItens } from '../domain/orcamento';
import { formatCurrencyBRL, type BudgetVersionItem } from '../types/workshop';

/** Itens publicados como numa ordem de serviço: serviços, depois peças, cada parte com sua soma. */
export function ItensOrcamento({ itens }: { itens: BudgetVersionItem[] }) {
  return (
    <div className="space-y-4">
      {separarItens(itens).map((grupo) => (
        <section key={grupo.tipo}>
          <h3 className="flex justify-between gap-3 border-b border-linha pb-1 text-lg font-semibold">
            <span>{grupo.titulo}</span>
            <span className="tabular-nums">{formatCurrencyBRL(grupo.totalCents)}</span>
          </h3>
          <ul>
            {grupo.itens.map((item) => (
              <li key={item.id} className="py-1.5">
                <div className="item-linha">
                  <span className="min-w-0 break-words">{item.description}</span>
                  <span aria-hidden="true" className="item-pontos" />
                  <span className="shrink-0 font-medium tabular-nums">{formatCurrencyBRL(item.totalCents)}</span>
                </div>
                {item.quantity !== 1 && (
                  <p className="text-sm text-apoio tabular-nums">
                    {item.quantity.toLocaleString('pt-BR')} × {formatCurrencyBRL(item.unitPriceCents)}
                  </p>
                )}
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
