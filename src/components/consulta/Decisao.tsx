import { CheckCircle2, XCircle } from 'lucide-react';
import { formatCurrencyBRL, formatDateTimeBR, VALIDATION_LIMITS } from '../../types/workshop';
import type { Dados as D } from './dados';

export function Decisao({ d }: { d: D }) {
  const { consulta, pendingDecision, setPendingDecision, rejectionReason, setRejectionReason, submitting, actionError, handleConfirmDecision, proposalExpired, isWaitingDecision } = d;
  return (
    <>
        {/* Área de decisão vinculada exatamente à versão vigente */}
        <section className="bg-white border border-slate-200 rounded-xl p-5">
          {isWaitingDecision ? (
            <div className="space-y-4">
              <div>
                <h2 className="text-base font-semibold text-navy-900">
                  Sua decisão sobre o orçamento v{consulta.currentVersion}
                </h2>
                <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                  A oficina só iniciará o reparo após a sua aprovação explícita desta versão.
                </p>
              </div>

              {actionError && (
                <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-800">
                  {actionError}
                </div>
              )}

              {!pendingDecision ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setPendingDecision('APROVADO')}
                    className="min-h-[46px] inline-flex items-center justify-center gap-2 px-5 py-3 rounded-lg bg-emerald-700 hover:bg-emerald-600 text-white text-sm font-semibold transition-colors cursor-pointer"
                  >
                    <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                    <span>APROVAR v{consulta.currentVersion}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setPendingDecision('RECUSADO')}
                    className="min-h-[46px] inline-flex items-center justify-center gap-2 px-5 py-3 rounded-lg border border-red-300 bg-white hover:bg-red-50 text-red-700 text-sm font-semibold transition-colors cursor-pointer"
                  >
                    <XCircle className="w-4 h-4" aria-hidden="true" />
                    <span>RECUSAR v{consulta.currentVersion}</span>
                  </button>
                </div>
              ) : (
                <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-3">
                  {pendingDecision === 'APROVADO' ? (
                    <>
                      <p className="text-sm font-semibold text-navy-900">
                        Confirmar aprovação da versão v{consulta.currentVersion}?
                      </p>
                      <p className="text-xs text-slate-600 leading-relaxed">
                        Você autoriza a execução dos itens listados no total de{' '}
                        <strong className="font-mono tabular-nums">
                          {formatCurrencyBRL(consulta.currentTotalCents)}
                        </strong>
                        . Após confirmar, não será possível alterar esta decisão na v{consulta.currentVersion}.
                      </p>
                    </>
                  ) : (
                    <>
                      <p className="text-sm font-semibold text-navy-900">
                        Confirmar recusa da versão v{consulta.currentVersion}?
                      </p>
                      <p className="text-xs text-slate-600 leading-relaxed">
                        A oficina será avisada e poderá enviar uma nova proposta revisada (v
                        {consulta.currentVersion + 1}).
                      </p>
                      <div>
                        <label className="block text-xs font-medium text-slate-700 mb-1">
                          Motivo da recusa (opcional)
                        </label>
                        <textarea
                          rows={2}
                          maxLength={VALIDATION_LIMITS.REASON_MAX}
                          value={rejectionReason}
                          onChange={(e) => setRejectionReason(e.target.value)}
                          placeholder="Ex: Gostaria de verificar outra opção de peça ou fazer apenas o freio."
                          className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
                        />
                      </div>
                    </>
                  )}

                  <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-2 pt-1">
                    <button
                      type="button"
                      disabled={submitting}
                      onClick={() => {
                        setPendingDecision(null);
                        setRejectionReason('');
                      }}
                      className="min-h-[42px] px-4 py-2 rounded-lg border border-slate-300 bg-white text-sm font-medium text-slate-700 cursor-pointer"
                    >
                      Voltar
                    </button>
                    <button
                      type="button"
                      disabled={submitting}
                      onClick={handleConfirmDecision}
                      className={`min-h-[42px] px-5 py-2 rounded-lg text-white text-sm font-semibold cursor-pointer ${
                        pendingDecision === 'APROVADO'
                          ? 'bg-emerald-700 hover:bg-emerald-600'
                          : 'bg-red-700 hover:bg-red-600'
                      }`}
                    >
                      {submitting
                        ? 'Registrando...'
                        : pendingDecision === 'APROVADO'
                          ? 'Confirmar aprovação'
                          : 'Confirmar recusa'}
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : (
            /* Confirmação bloqueada após decisão na mesma versão */
            <div className="space-y-2">
              {consulta.status === 'AGUARDANDO_APROVACAO' && proposalExpired ? (
                <div className="p-4 rounded-lg bg-amber-50 border border-amber-200 text-sm text-amber-900">
                  Esta proposta venceu. A aprovação e a recusa estão bloqueadas. Peça à oficina que publique uma nova versão no mesmo link.
                </div>
              ) : consulta.status === 'AGUARDANDO_APROVACAO' ? (
                <p className="text-sm text-slate-600">Carregando a versão vigente...</p>
              ) : consulta.status === 'RECUSADO' ? (
                <div className="p-4 rounded-lg bg-red-50 border border-red-200 space-y-1.5">
                  <div className="flex items-center gap-2 text-sm font-semibold text-red-800">
                    <XCircle className="w-4 h-4 shrink-0" />
                    <span>Decisão registrada: Orçamento v{consulta.currentVersion} recusado</span>
                  </div>
                  {consulta.decisionReason && (
                    <p className="text-xs text-red-800">
                      Motivo informado: “{consulta.decisionReason}”
                    </p>
                  )}
                  <p className="text-xs text-red-700">
                    A resposta para a v{consulta.currentVersion} já foi gravada em{' '}
                    {formatDateTimeBR(consulta.decidedAt)}. Caso a oficina publique uma nova versão, ela aparecerá automaticamente neste mesmo link.
                  </p>
                </div>
              ) : (
                <div className="p-4 rounded-lg bg-emerald-50 border border-emerald-200 space-y-1.5">
                  <div className="flex items-center gap-2 text-sm font-semibold text-emerald-800">
                    <CheckCircle2 className="w-4 h-4 shrink-0" />
                    <span>
                      Orçamento v{consulta.decidedVersion} aprovado em{' '}
                      {formatDateTimeBR(consulta.decidedAt)}
                    </span>
                  </div>
                  <p className="text-xs text-emerald-700">
                    Decisão confirmada e bloqueada contra alterações nesta versão. Acompanhe abaixo o andamento do serviço.
                  </p>
                </div>
              )}
            </div>
          )}
        </section>
    </>
  );
}
