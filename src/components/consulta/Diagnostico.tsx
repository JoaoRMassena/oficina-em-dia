import type { Dados as D } from './dados';

export function Diagnostico({ d }: { d: D }) {
  const { consulta, currentVersionObj } = d;
  return (
    <>
        {/* Diagnóstico técnico */}
        <section className="bg-white border border-slate-200 rounded-xl p-5">
          <h2 className="text-sm font-semibold text-navy-900 mb-2">Diagnóstico da oficina</h2>
          <p className="text-sm text-slate-700 leading-relaxed">
            {consulta.diagnosis || 'Avaliação técnica incluída nos itens abaixo.'}
          </p>
          {currentVersionObj?.notes && (
            <p className="mt-3 pt-3 border-t border-slate-100 text-xs text-slate-600">
              <span className="font-medium text-slate-800">Observações da v{consulta.currentVersion}:</span>{' '}
              {currentVersionObj.notes}
            </p>
          )}
        </section>
    </>
  );
}
