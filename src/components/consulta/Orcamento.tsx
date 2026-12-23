import { formatCurrencyBRL, formatDateTimeBR } from '../../types/workshop';
import type { Dados as D } from './dados';

export function Orcamento({ d }: { d: D }) {
  const { consulta, currentVersionObj, expiry, proposalExpired, currentItems } = d;
  return (
    <>
        {/* Orçamento vigente */}
        <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between gap-4">
            <div>
              <h2 className="text-base font-semibold text-navy-900">
                Orçamento vigente (v{consulta.currentVersion})
              </h2>
              <p className="text-xs text-slate-500">
                Publicado em {formatDateTimeBR(currentVersionObj?.createdAt)}
              </p>
              {expiry && (
                <p className={`text-xs ${proposalExpired ? 'text-red-700' : 'text-slate-500'}`}>
                  {proposalExpired ? 'Venceu em' : 'Válido até'} {expiry.toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' })}
                </p>
              )}
            </div>
            <div className="text-right">
              <span className="text-xs text-slate-500 block">Total</span>
              <span className="text-lg sm:text-xl font-bold text-navy-900 font-mono tabular-nums">
                {formatCurrencyBRL(consulta.currentTotalCents)}
              </span>
            </div>
          </div>

          {/* Lista responsiva no celular + tabela no desktop */}
          <div className="divide-y divide-slate-100 sm:hidden">
            {currentItems.map((item) => (
              <div key={item.id} className="p-4 flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <span className="text-[11px] font-medium text-slate-500 block">
                    {item.kind === 'PECA' ? 'Peça' : 'Serviço'}
                  </span>
                  <p className="text-sm font-medium text-slate-900">{item.description}</p>
                  <p className="text-xs text-slate-500 font-mono tabular-nums mt-0.5">
                    {item.quantity} × {formatCurrencyBRL(item.unitPriceCents)}
                  </p>
                </div>
                <span className="text-sm font-semibold text-navy-900 font-mono tabular-nums shrink-0">
                  {formatCurrencyBRL(item.totalCents)}
                </span>
              </div>
            ))}
          </div>

          <div className="hidden sm:block overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-xs font-medium text-slate-500">
                  <th className="py-2.5 px-5">Tipo</th>
                  <th className="py-2.5 px-3">Descrição</th>
                  <th className="py-2.5 px-3 text-right">Qtd</th>
                  <th className="py-2.5 px-3 text-right">Unitário</th>
                  <th className="py-2.5 px-5 text-right">Subtotal</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {currentItems.map((item) => (
                  <tr key={item.id}>
                    <td className="py-3 px-5 text-xs font-medium text-slate-600">
                      {item.kind === 'PECA' ? 'Peça' : 'Serviço'}
                    </td>
                    <td className="py-3 px-3 text-slate-900">{item.description}</td>
                    <td className="py-3 px-3 text-right font-mono tabular-nums text-slate-700">
                      {item.quantity}
                    </td>
                    <td className="py-3 px-3 text-right font-mono tabular-nums text-slate-700">
                      {formatCurrencyBRL(item.unitPriceCents)}
                    </td>
                    <td className="py-3 px-5 text-right font-mono tabular-nums font-medium text-slate-900">
                      {formatCurrencyBRL(item.totalCents)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="px-5 py-3.5 bg-slate-50 border-t border-slate-200 flex items-center justify-between">
            <span className="text-sm font-medium text-slate-700">
              Total da versão v{consulta.currentVersion}
            </span>
            <span className="text-lg font-bold text-navy-900 font-mono tabular-nums">
              {formatCurrencyBRL(consulta.currentTotalCents)}
            </span>
          </div>
        </section>
    </>
  );
}
