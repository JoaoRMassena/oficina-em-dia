import { ChevronDown, ChevronUp } from 'lucide-react';
import { formatCurrencyBRL, formatDateTimeBR } from '../../types/workshop';
import type { Ficha } from './useFicha';

export function Historico({ f }: { f: Ficha }) {
  const { versions, decisions, versionItemsMap, expandedVersion, setExpandedVersion } = f;
  return (
    <>
          {/* Card 3: Histórico de versões preservadas (v1, v2...) */}
          {versions.length > 0 && (
            <section className="bg-white border border-slate-200 rounded-xl p-6">
              <h2 className="text-base font-semibold text-navy-900 mb-4">
                Histórico de versões e decisões
              </h2>
              <div className="divide-y divide-slate-200 border border-slate-200 rounded-lg">
                {versions.map((ver) => {
                  const dec = decisions[ver.versionNumber];
                  const isOpen = expandedVersion === ver.versionNumber;
                  const items = versionItemsMap[ver.versionNumber] ?? [];
                  return (
                    <div key={ver.id}>
                      <button
                        type="button"
                        onClick={() => setExpandedVersion(isOpen ? null : ver.versionNumber)}
                        className="w-full px-4 py-3 flex items-center justify-between gap-4 hover:bg-slate-50 text-left cursor-pointer"
                      >
                        <div className="flex flex-wrap items-center gap-2.5 text-sm">
                          <span className="font-mono font-semibold text-navy-900">
                            v{ver.versionNumber}
                          </span>
                          <span aria-hidden="true" className="text-slate-300">·</span>
                          <span className="font-mono tabular-nums font-medium text-slate-800">
                            {formatCurrencyBRL(ver.totalCents)}
                          </span>
                          <span aria-hidden="true" className="text-slate-300">·</span>
                          {dec ? (
                            <span
                              className={`text-xs font-medium ${
                                dec.decision === 'APROVADO' ? 'text-emerald-700' : 'text-red-700'
                              }`}
                            >
                              {dec.decision === 'APROVADO' ? 'Aprovado' : 'Recusado'} em{' '}
                              {formatDateTimeBR(dec.createdAt)}
                            </span>
                          ) : (
                            <span className="text-xs font-medium text-amber-700">
                              Aguardando decisão
                            </span>
                          )}
                        </div>
                        {isOpen ? (
                          <ChevronUp className="w-4 h-4 text-slate-400 shrink-0" />
                        ) : (
                          <ChevronDown className="w-4 h-4 text-slate-400 shrink-0" />
                        )}
                      </button>

                      {isOpen && (
                        <div className="px-4 pb-4 pt-2 bg-slate-50/70 border-t border-slate-100 space-y-3">
                          {ver.notes && (
                            <p className="text-xs text-slate-600">
                              <span className="font-medium text-slate-700">Observações:</span>{' '}
                              {ver.notes}
                            </p>
                          )}
                          {dec?.decision === 'RECUSADO' && dec.reason && (
                            <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-800">
                              <span className="font-semibold">Motivo da recusa do cliente:</span>{' '}
                              {dec.reason}
                            </div>
                          )}
                          <ul className="divide-y divide-slate-200 text-xs bg-white border border-slate-200 rounded-lg">
                            {items.map((it) => (
                              <li
                                key={it.id}
                                className="px-3 py-2 flex items-center justify-between gap-2"
                              >
                                <span className="text-slate-800">
                                  <span className="text-slate-500 mr-1.5">
                                    [{it.kind === 'PECA' ? 'Peça' : 'Serviço'}]
                                  </span>
                                  {it.description} ({it.quantity}x)
                                </span>
                                <span className="font-mono tabular-nums font-medium text-slate-900">
                                  {formatCurrencyBRL(it.totalCents)}
                                </span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </section>
          )}
    </>
  );
}
