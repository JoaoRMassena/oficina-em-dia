import { STATUS_LABELS } from '../../types/workshop';
import { PROGRESS_STEPS } from './etapas';
import type { Dados as D } from './dados';

export function Identificacao({ d }: { d: D }) {
  const { consulta, activeStep } = d;
  return (
    <>
        {/* Identificação do veículo e status atual */}
        <section className="bg-white border border-slate-200 rounded-xl p-5">
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 mb-4">
            <div>
              <p className="text-xs font-medium text-blue-700 mb-0.5">
                {consulta.workshopName} · Proprietário: {consulta.clientName}
              </p>
              <h1 className="text-xl font-bold text-navy-900">{consulta.vehicleModel}</h1>
              <p className="text-xs font-mono tabular-nums text-slate-600 mt-0.5">
                Placa {consulta.vehiclePlate} · Ano {consulta.vehicleYear}
              </p>
            </div>
            <div className="sm:text-right">
              <span className="text-xs text-slate-500 block">Situação atual</span>
              <span className="text-sm font-semibold text-blue-700">
                {STATUS_LABELS[consulta.status]}
              </span>
            </div>
          </div>

          {/* Barra de andamento (responsiva em celular) */}
          <div className="pt-4 border-t border-slate-100">
            <div className="grid grid-cols-5 gap-1.5 sm:gap-2">
              {PROGRESS_STEPS.map((step, index) => {
                const done = index < activeStep || (index === activeStep && consulta.status !== 'AGUARDANDO_APROVACAO' && consulta.status !== 'RECUSADO');
                const current = index === activeStep;
                return (
                  <div key={step.key} className="text-center">
                    <div
                      className={`h-1.5 rounded-full mb-1.5 ${
                        done
                          ? 'bg-emerald-600'
                          : current
                            ? consulta.status === 'RECUSADO'
                              ? 'bg-red-500'
                              : 'bg-blue-600'
                            : 'bg-slate-200'
                      }`}
                    />
                    <span
                      className={`block text-[11px] leading-tight ${
                        current || done ? 'font-medium text-slate-800' : 'text-slate-400'
                      }`}
                    >
                      {step.label}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </section>
    </>
  );
}
