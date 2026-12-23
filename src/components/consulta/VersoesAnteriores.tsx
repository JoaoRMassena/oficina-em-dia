import { ChevronDown, ChevronUp } from 'lucide-react';
import { formatCurrencyBRL, formatDateTimeBR } from '../../types/workshop';
import type { Dados as D } from './dados';

export function VersoesAnteriores({ d }: { d: D }) {
  const { decisions, versionItemsMap, showOldVersions, setShowOldVersions, previousVersions } = d;
  return (
    <>
        {/* Versões anteriores preservadas (somente leitura) */}
        {previousVersions.length > 0 && (
          <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
            <button
              type="button"
              onClick={() => setShowOldVersions((prev) => !prev)}
              className="w-full px-5 py-3.5 flex items-center justify-between text-left hover:bg-slate-50 cursor-pointer"
            >
              <span className="text-sm font-semibold text-navy-900">
                Versões anteriores ({previousVersions.length})
              </span>
              {showOldVersions ? (
                <ChevronUp className="w-4 h-4 text-slate-400" />
              ) : (
                <ChevronDown className="w-4 h-4 text-slate-400" />
              )}
            </button>

            {showOldVersions && (
              <div className="divide-y divide-slate-200 border-t border-slate-200">
                {previousVersions.map((ver) => {
                  const dec = decisions[ver.versionNumber];
                  const items = versionItemsMap[ver.versionNumber] ?? [];
                  return (
                    <div key={ver.id} className="p-5 bg-slate-50/60 space-y-2.5">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="text-xs font-mono font-semibold text-slate-800">
                          Versão v{ver.versionNumber} (encerrada)
                        </span>
                        <span className="text-xs font-mono tabular-nums font-semibold text-slate-900">
                          {formatCurrencyBRL(ver.totalCents)}
                        </span>
                      </div>
                      {dec && (
                        <p className="text-xs text-red-700">
                          Decisão registrada: {dec.decision === 'RECUSADO' ? 'Recusado' : 'Aprovado'} em{' '}
                          {formatDateTimeBR(dec.createdAt)}
                          {dec.reason ? ` — “${dec.reason}”` : ''}
                        </p>
                      )}
                      <ul className="text-xs text-slate-600 space-y-1">
                        {items.map((it) => (
                          <li key={it.id} className="flex justify-between gap-2">
                            <span>
                              {it.description} ({it.quantity}x)
                            </span>
                            <span className="font-mono tabular-nums">
                              {formatCurrencyBRL(it.totalCents)}
                            </span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        )}
    </>
  );
}
