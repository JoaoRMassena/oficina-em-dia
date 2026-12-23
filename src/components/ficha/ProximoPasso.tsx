import { CheckCircle2, Lock, XCircle } from 'lucide-react';
import { formatDateTimeBR } from '../../types/workshop';
import type { Ficha } from './useFicha';

export function ProximoPasso({ f }: { f: Ficha }) {
  const { busyAction, deliveryRecipient, setDeliveryRecipient, deliveryRole, setDeliveryRole, deliveryConfirmed, setDeliveryConfirmed, deliveryCorrection, setDeliveryCorrection, deliveryReopen, setDeliveryReopen, effectiveConsulta, liveStatus, liveVersion, proposalExpired, nextVersionNumber, handleAdvanceStatus, handleDeliveryCorrection } = f;
  return (
    <>
          {/* Card B: Decisão do cliente & Avanço da execução */}
          <section className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
            <h2 className="text-sm font-semibold text-navy-900">
              Decisão e andamento do serviço
            </h2>

            {liveStatus === 'RASCUNHO' && (
              <p className="text-xs text-slate-600 leading-relaxed">
                Publique a versão v1 do orçamento ao lado para liberar a aprovação pelo cliente.
              </p>
            )}

            {liveStatus === 'AGUARDANDO_APROVACAO' && (
              <div className="space-y-3">
                <div className="p-3 rounded-lg bg-amber-50 border border-amber-200 text-xs text-amber-900 leading-relaxed">
                  {proposalExpired
                    ? `Orçamento v${liveVersion} vencido. Renove a proposta ao lado; esta versão não pode mais ser aprovada.`
                    : `Aguardando resposta do cliente para o orçamento v${liveVersion}.`}
                </div>
                <button
                  type="button"
                  disabled
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-slate-100 text-slate-400 text-xs font-medium cursor-not-allowed"
                >
                  <Lock className="w-3.5 h-3.5" />
                  <span>Iniciar execução (bloqueado até aprovação)</span>
                </button>
              </div>
            )}

            {liveStatus === 'RECUSADO' && (
              <div className="p-3.5 rounded-lg bg-red-50 border border-red-200 space-y-1.5">
                <div className="flex items-center gap-2 text-xs font-semibold text-red-800">
                  <XCircle className="w-4 h-4 shrink-0" />
                  <span>Orçamento v{liveVersion} recusado pelo cliente</span>
                </div>
                {effectiveConsulta?.decisionReason && (
                  <p className="text-xs text-red-800">
                    Motivo: “{effectiveConsulta.decisionReason}”
                  </p>
                )}
                <p className="text-xs text-red-700 pt-1">
                  Ajuste os itens ao lado e publique a versão v{nextVersionNumber}.
                </p>
              </div>
            )}

            {liveStatus === 'APROVADO' && effectiveConsulta && (
              <div className="space-y-3">
                <div className="p-3.5 rounded-lg bg-emerald-50 border border-emerald-200 space-y-1">
                  <div className="flex items-center gap-2 text-xs font-semibold text-emerald-800">
                    <CheckCircle2 className="w-4 h-4 shrink-0" />
                    <span>
                      Orçamento v{effectiveConsulta.decidedVersion} aprovado
                    </span>
                  </div>
                  <p className="text-xs text-emerald-700">
                    Aprovado em {formatDateTimeBR(effectiveConsulta.decidedAt)}. Execução liberada.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => handleAdvanceStatus('EM_EXECUCAO')}
                  disabled={busyAction === 'EM_EXECUCAO'}
                  className="w-full px-4 py-2.5 rounded-lg bg-blue-700 hover:bg-blue-600 disabled:opacity-60 text-white text-sm font-medium cursor-pointer"
                >
                  {busyAction === 'EM_EXECUCAO' ? 'Registrando...' : 'Iniciar execução do serviço'}
                </button>
              </div>
            )}

            {liveStatus === 'EM_EXECUCAO' && (
              <div className="space-y-3">
                <div className="p-3 rounded-lg bg-blue-50 border border-blue-200 text-xs text-blue-900">
                  Serviço em execução (aprovado na v{effectiveConsulta?.decidedVersion}).
                </div>
                <p className="text-xs text-slate-600">
                  Serviço ou valor adicional exige uma nova versão. A publicação pausa a execução até outra aprovação.
                </p>
                <button
                  type="button"
                  onClick={() => handleAdvanceStatus('PRONTO_ENTREGA')}
                  disabled={busyAction === 'PRONTO_ENTREGA'}
                  className="w-full px-4 py-2.5 rounded-lg bg-navy-900 hover:bg-navy-800 disabled:opacity-60 text-white text-sm font-medium cursor-pointer"
                >
                  {busyAction === 'PRONTO_ENTREGA'
                    ? 'Registrando...'
                    : 'Marcar como pronto para entrega'}
                </button>
              </div>
            )}

            {liveStatus === 'PRONTO_ENTREGA' && (
              <div className="space-y-3">
                <div className="p-3 rounded-lg bg-indigo-50 border border-indigo-200 text-xs text-indigo-900">
                  Veículo concluído. O atendimento permanece nesta etapa até a retirada ser confirmada.
                </div>
                <label className="block text-xs font-medium text-slate-700">
                  Nome de quem retirou o veículo
                  <input
                    type="text"
                    maxLength={80}
                    value={deliveryRecipient}
                    onChange={(e) => setDeliveryRecipient(e.target.value)}
                    className="mt-1 w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
                  />
                </label>
                <label className="block text-xs font-medium text-slate-700">
                  Relação com o proprietário
                  <select
                    value={deliveryRole}
                    onChange={(e) => setDeliveryRole(e.target.value as 'PROPRIETARIO' | 'REPRESENTANTE')}
                    className="mt-1 w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
                  >
                    <option value="PROPRIETARIO">Proprietário</option>
                    <option value="REPRESENTANTE">Representante</option>
                  </select>
                </label>
                <label className="flex items-start gap-2 text-xs text-slate-700">
                  <input
                    type="checkbox"
                    checked={deliveryConfirmed}
                    onChange={(e) => setDeliveryConfirmed(e.target.checked)}
                    className="mt-0.5"
                  />
                  <span>Conferi a retirada e registrei a confirmação de quem recebeu o veículo.</span>
                </label>
                <button
                  type="button"
                  onClick={() => handleAdvanceStatus('ENTREGUE')}
                  disabled={busyAction === 'ENTREGUE' || !deliveryConfirmed || deliveryRecipient.trim().length < 2}
                  className="w-full px-4 py-2.5 rounded-lg bg-emerald-700 hover:bg-emerald-600 disabled:opacity-60 text-white text-sm font-medium cursor-pointer"
                >
                  {busyAction === 'ENTREGUE' ? 'Registrando...' : 'Registrar entrega do veículo'}
                </button>
              </div>
            )}

            {liveStatus === 'ENTREGUE' && (
              <div className="space-y-3">
                <div className="p-3 rounded-lg bg-slate-100 border border-slate-200 text-xs text-slate-800">
                  Veículo entregue. O registro original permanece no histórico.
                </div>
                <label className="block text-xs font-medium text-slate-700">
                  Corrigir informação do registro de entrega
                  <textarea
                    rows={2}
                    maxLength={180}
                    value={deliveryCorrection}
                    onChange={(e) => setDeliveryCorrection(e.target.value)}
                    placeholder="Descreva o dado corrigido e o motivo."
                    className="mt-1 w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
                  />
                </label>
                <label className="flex items-start gap-2 text-xs text-slate-700">
                  <input type="checkbox" checked={deliveryReopen}
                    onChange={(e) => setDeliveryReopen(e.target.checked)} className="mt-0.5" />
                  <span>A entrega foi registrada por engano. Voltar a Pronto para entrega e aguardar a retirada real.</span>
                </label>
                <button
                  type="button"
                  disabled={busyAction === 'correction' || deliveryCorrection.trim().length < 5}
                  onClick={handleDeliveryCorrection}
                  className="w-full px-4 py-2 rounded-lg border border-slate-300 text-slate-700 text-xs font-medium disabled:opacity-50"
                >
                  {busyAction === 'correction' ? 'Registrando...' : deliveryReopen
                    ? 'Desfazer entrega e registrar motivo' : 'Adicionar retificação ao histórico'}
                </button>
              </div>
            )}
          </section>
    </>
  );
}
