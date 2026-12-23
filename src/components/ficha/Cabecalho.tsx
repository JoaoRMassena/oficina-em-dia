import { ArrowLeft, Trash2 } from 'lucide-react';
import { STATUS_DOT_COLOR, STATUS_LABELS, STATUS_TEXT_COLOR } from '../../types/workshop';
import type { Ficha } from './useFicha';

export function Cabecalho({ f }: { f: Ficha }) {
  const { order, onBack, busyAction, confirmDeleteDraft, setConfirmDeleteDraft, liveStatus, liveVersion, proposalExpired, handleDeleteDraft } = f;
  return (
    <>
      {/* Voltar + Título */}
      <div className="mb-6">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-navy-900 mb-3 cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          <span>Voltar aos atendimentos</span>
        </button>

        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-3">
              <h1 className="text-2xl font-bold text-navy-900 tracking-tight">
                {order.vehicleModel}
              </h1>
              <span className="text-sm font-mono tabular-nums text-slate-600">
                {order.vehiclePlate} · {order.vehicleYear}
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-3 text-sm text-slate-600 mt-1">
              <span>Cliente: {order.clientName}</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono tabular-nums text-xs">{order.clientContact}</span>
              <span aria-hidden="true">·</span>
              <span className={`inline-flex items-center gap-1.5 font-medium ${STATUS_TEXT_COLOR[liveStatus]}`}>
                <span className={`w-2 h-2 rounded-full ${STATUS_DOT_COLOR[liveStatus]}`} aria-hidden="true" />
                {proposalExpired ? 'Orçamento vencido' : STATUS_LABELS[liveStatus]}
              </span>
              {liveVersion > 0 && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono text-xs text-slate-700">Versão vigente: v{liveVersion}</span>
                </>
              )}
            </div>
          </div>

          {liveStatus === 'RASCUNHO' && (
            <div>
              {!confirmDeleteDraft ? (
                <button
                  type="button"
                  onClick={() => setConfirmDeleteDraft(true)}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-300 text-xs font-medium text-slate-600 hover:text-red-700 hover:border-red-300 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  Excluir rascunho
                </button>
              ) : (
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleDeleteDraft}
                    disabled={busyAction === 'deleteOrder'}
                    className="px-3 py-2 rounded-lg bg-red-600 hover:bg-red-700 text-white text-xs font-medium cursor-pointer"
                  >
                    Confirmar exclusão
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmDeleteDraft(false)}
                    className="px-3 py-2 rounded-lg border border-slate-300 text-xs text-slate-700 cursor-pointer"
                  >
                    Cancelar
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </>
  );
}
