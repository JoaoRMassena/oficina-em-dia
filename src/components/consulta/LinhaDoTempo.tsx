import { Clock } from 'lucide-react';
import { formatDateTimeBR } from '../../types/workshop';
import type { Dados as D } from './dados';

export function LinhaDoTempo({ d }: { d: D }) {
  const { consulta, timeline } = d;
  return (
    <>
        {/* Linha do tempo do atendimento */}
        <section className="bg-white border border-slate-200 rounded-xl p-5">
          <div className="flex items-center gap-2 mb-4">
            <Clock className="w-4 h-4 text-blue-700" aria-hidden="true" />
            <h2 className="text-sm font-semibold text-navy-900">Linha do tempo do reparo</h2>
          </div>

          {timeline.length === 0 ? (
            <p className="text-xs text-slate-500">Nenhum evento registrado ainda.</p>
          ) : (
            <ol className="space-y-3.5">
              {timeline.map((evt) => (
                <li
                  key={evt.id}
                  className="pb-3 border-b border-slate-100 last:border-b-0 last:pb-0"
                >
                  <div className="flex items-center justify-between gap-2 text-xs text-slate-500 mb-0.5">
                    <span className="font-medium text-slate-700">
                      {evt.actorRole === 'CLIENTE' ? 'Proprietário' : consulta.workshopName}
                    </span>
                    <span className="font-mono tabular-nums">
                      {formatDateTimeBR(evt.createdAt)}
                    </span>
                  </div>
                  <p className="text-sm text-slate-800">{evt.description}</p>
                </li>
              ))}
            </ol>
          )}
        </section>
    </>
  );
}
