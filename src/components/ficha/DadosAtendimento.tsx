import { normalizePlate, VALIDATION_LIMITS } from '../../types/workshop';
import type { Ficha } from './useFicha';

export function DadosAtendimento({ f }: { f: Ficha }) {
  const {
    order, editingInfo, setEditingInfo, clientName, setClientName, clientContact, setClientContact,
    vehicleModel, setVehicleModel, vehiclePlate, setVehiclePlate, vehicleYear, setVehicleYear,
    reportedIssue, setReportedIssue, diagnosis, setDiagnosis, busyAction, effectiveConsulta, canEditBudget,
    handleSaveInfo,
  } = f;

  return (
    <section aria-labelledby="titulo-carro">
      <div className="titulo-secao flex items-end justify-between gap-3">
        <h2 id="titulo-carro">Relato e diagnóstico</h2>
        {canEditBudget && !editingInfo && (
          <button type="button" onClick={() => setEditingInfo(true)} className="elo font-sans text-base">
            Editar ficha
          </button>
        )}
      </div>

      {editingInfo ? (
        <form onSubmit={handleSaveInfo} className="mt-4 grid gap-4 sm:grid-cols-6">
          <label className="rotulo sm:col-span-3">
            Cliente
            <input className="campo" required value={clientName} onChange={(e) => setClientName(e.target.value)} />
          </label>
          <label className="rotulo sm:col-span-3">
            Contato (privado)
            <input className="campo" required value={clientContact} onChange={(e) => setClientContact(e.target.value)} />
          </label>
          <label className="rotulo sm:col-span-3">
            Veículo
            <input className="campo" required value={vehicleModel} onChange={(e) => setVehicleModel(e.target.value)} />
          </label>
          <label className="rotulo sm:col-span-2">
            Placa
            <input className="campo uppercase" required value={vehiclePlate} onChange={(e) => setVehiclePlate(normalizePlate(e.target.value))} />
          </label>
          <label className="rotulo sm:col-span-1">
            Ano
            <input type="number" className="campo" required value={vehicleYear} onChange={(e) => setVehicleYear(Number(e.target.value))} />
          </label>
          <label className="rotulo sm:col-span-6">
            Relato do cliente
            <textarea className="campo" rows={2} required value={reportedIssue} onChange={(e) => setReportedIssue(e.target.value)} />
          </label>
          <label className="rotulo sm:col-span-6">
            Diagnóstico técnico
            <textarea className="campo" rows={3} value={diagnosis} onChange={(e) => setDiagnosis(e.target.value)} />
          </label>
          <div className="flex justify-end gap-3 sm:col-span-6">
            <button type="button" className="botao" onClick={() => setEditingInfo(false)}>
              Cancelar
            </button>
            <button type="submit" className="botao botao-forte" disabled={busyAction === 'info'}>
              {busyAction === 'info' ? 'Salvando...' : 'Salvar ficha'}
            </button>
          </div>
        </form>
      ) : (
        <div className="mt-3 space-y-4">
          <div>
            <p className="rotulo">O cliente contou</p>
            <p className="break-words">{order.reportedIssue}</p>
          </div>
          {canEditBudget ? (
            <label className="rotulo">
              Diagnóstico (o cliente vê quando o orçamento é publicado)
              <textarea
                className="campo"
                rows={3}
                maxLength={VALIDATION_LIMITS.DIAGNOSIS_MAX}
                value={diagnosis}
                onChange={(e) => setDiagnosis(e.target.value)}
                placeholder="O que foi encontrado na inspeção"
              />
            </label>
          ) : (
            <div>
              <p className="rotulo">A oficina encontrou</p>
              <p className="break-words">{effectiveConsulta?.diagnosis || order.diagnosis || 'Sem diagnóstico informado.'}</p>
            </div>
          )}
        </div>
      )}
    </section>
  );
}
