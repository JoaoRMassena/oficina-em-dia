import { formatDateTimeBR } from '../../types/workshop';
import type { Ficha } from './useFicha';

export function LinhaDoTempo({ f }: { f: Ficha }) {
  const { timeline } = f;
  return (
    <>
          {/* Card C: Linha do tempo */}
          <section className="bg-white border border-slate-200 rounded-xl p-5">
            <h2 className="text-sm font-semibold text-navy-900 mb-3">Linha do tempo</h2>
            {timeline.length === 0 ? (
              <p className="text-xs text-slate-500">
                Os registros de data e hora aparecem aqui a partir da publicação da v1.
              </p>
            ) : (
              <ol className="space-y-3.5">
                {timeline.map((evt) => (
                  <li key={evt.id} className="pb-3 border-b border-slate-100 last:border-b-0 last:pb-0">
                    <div className="flex items-center justify-between gap-2 text-xs text-slate-500 mb-0.5">
                      <span className="font-medium text-slate-700">
                        {evt.actorRole === 'CLIENTE' ? 'Cliente' : 'Oficina'}
                      </span>
                      <span className="font-mono tabular-nums">
                        {formatDateTimeBR(evt.createdAt)}
                      </span>
                    </div>
                    <p className="text-xs text-slate-800 leading-relaxed">{evt.description}</p>
                  </li>
                ))}
              </ol>
            )}
          </section>
    </>
  );
}
