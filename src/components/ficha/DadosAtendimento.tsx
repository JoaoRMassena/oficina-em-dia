import { normalizePlate, VALIDATION_LIMITS } from '../../types/workshop';
import type { Ficha } from './useFicha';

export function DadosAtendimento({ f }: { f: Ficha }) {
  const { order, editingInfo, setEditingInfo, clientName, setClientName, clientContact, setClientContact, vehicleModel, setVehicleModel, vehiclePlate, setVehiclePlate, vehicleYear, setVehicleYear, reportedIssue, setReportedIssue, diagnosis, setDiagnosis, busyAction, effectiveConsulta, canEditBudget, handleSaveInfo } = f;
  return (
    <>
          {/* Card 1: Dados do atendimento e diagnóstico */}
          <section className="bg-white border border-slate-200 rounded-xl p-6">
            <div className="flex items-center justify-between gap-4 mb-4">
              <h2 className="text-base font-semibold text-navy-900">
                Relato e diagnóstico técnico
              </h2>
              {canEditBudget && !editingInfo && (
                <button
                  type="button"
                  onClick={() => setEditingInfo(true)}
                  className="text-xs font-medium text-blue-700 hover:text-blue-800 cursor-pointer"
                >
                  Editar ficha
                </button>
              )}
            </div>

            {editingInfo ? (
              <form onSubmit={handleSaveInfo} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">Cliente</label>
                    <input
                      type="text"
                      required
                      value={clientName}
                      onChange={(e) => setClientName(e.target.value)}
                      className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      Contato (privado)
                    </label>
                    <input
                      type="text"
                      required
                      value={clientContact}
                      onChange={(e) => setClientContact(e.target.value)}
                      className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-6 gap-4">
                  <div className="sm:col-span-3">
                    <label className="block text-xs font-medium text-slate-700 mb-1">Veículo</label>
                    <input
                      type="text"
                      required
                      value={vehicleModel}
                      onChange={(e) => setVehicleModel(e.target.value)}
                      className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-medium text-slate-700 mb-1">Placa</label>
                    <input
                      type="text"
                      required
                      value={vehiclePlate}
                      onChange={(e) => setVehiclePlate(normalizePlate(e.target.value))}
                      className="w-full px-3 py-2 text-sm font-mono uppercase border border-slate-300 rounded-lg"
                    />
                  </div>
                  <div className="sm:col-span-1">
                    <label className="block text-xs font-medium text-slate-700 mb-1">Ano</label>
                    <input
                      type="number"
                      required
                      value={vehicleYear}
                      onChange={(e) => setVehicleYear(Number(e.target.value))}
                      className="w-full px-3 py-2 text-sm font-mono tabular-nums border border-slate-300 rounded-lg"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Relato do cliente
                  </label>
                  <textarea
                    rows={2}
                    required
                    value={reportedIssue}
                    onChange={(e) => setReportedIssue(e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Diagnóstico técnico
                  </label>
                  <textarea
                    rows={3}
                    value={diagnosis}
                    onChange={(e) => setDiagnosis(e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                  />
                </div>
                <div className="flex items-center justify-end gap-3">
                  <button
                    type="button"
                    onClick={() => setEditingInfo(false)}
                    className="px-3 py-1.5 rounded-lg border border-slate-300 text-xs font-medium text-slate-700 cursor-pointer"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    disabled={busyAction === 'info'}
                    className="px-4 py-1.5 rounded-lg bg-navy-900 text-white text-xs font-medium cursor-pointer"
                  >
                    {busyAction === 'info' ? 'Salvando...' : 'Salvar ficha'}
                  </button>
                </div>
              </form>
            ) : (
              <div className="space-y-4">
                <div>
                  <p className="text-xs font-medium text-slate-500 mb-1">Relato do cliente</p>
                  <p className="text-sm text-slate-800 leading-relaxed">{order.reportedIssue}</p>
                </div>
                <div className="pt-3 border-t border-slate-100">
                  <label className="block text-xs font-medium text-slate-500 mb-1.5">
                    Diagnóstico técnico (exibido ao cliente ao publicar o orçamento)
                  </label>
                  {canEditBudget ? (
                    <textarea
                      rows={3}
                      maxLength={VALIDATION_LIMITS.DIAGNOSIS_MAX}
                      value={diagnosis}
                      onChange={(e) => setDiagnosis(e.target.value)}
                      placeholder="Descreva o que foi encontrado na inspeção técnica..."
                      className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
                    />
                  ) : (
                    <p className="text-sm text-slate-800 leading-relaxed">
                      {effectiveConsulta?.diagnosis || order.diagnosis || 'Sem diagnóstico informado.'}
                    </p>
                  )}
                </div>
              </div>
            )}
          </section>
    </>
  );
}
