import React, { useEffect, useState } from 'react';
import { expiresAt, isExpired } from '../domain/proposalPolicy';
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock,
  Wrench,
  XCircle,
} from 'lucide-react';
import {
  fetchVersionItems,
  submitClientDecision,
  subscribePublicConsulta,
} from '../services/workshopService';
import {
  formatCurrencyBRL,
  formatDateTimeBR,
  STATUS_LABELS,
  VALIDATION_LIMITS,
  type BudgetVersion,
  type BudgetVersionItem,
  type DecisionValue,
  type PublicConsulta,
  type PublicStatus,
  type TimelineEvent,
  type VersionDecision,
} from '../types/workshop';

interface ClientConsultaViewProps {
  token: string;
  isWorkshopSignedIn: boolean;
  onBackToWorkshop: () => void;
}

const PROGRESS_STEPS: { key: string; label: string }[] = [
  { key: 'ORCAMENTO', label: 'Orçamento' },
  { key: 'APROVACAO', label: 'Aprovação' },
  { key: 'EXECUCAO', label: 'Em execução' },
  { key: 'PRONTO', label: 'Pronto p/ entrega' },
  { key: 'ENTREGUE', label: 'Entregue' },
];

function getStepIndex(status: PublicStatus): number {
  switch (status) {
    case 'AGUARDANDO_APROVACAO':
    case 'RECUSADO':
      return 1;
    case 'APROVADO':
      return 1;
    case 'EM_EXECUCAO':
      return 2;
    case 'PRONTO_ENTREGA':
      return 3;
    case 'ENTREGUE':
      return 4;
  }
}

export const ClientConsultaView: React.FC<ClientConsultaViewProps> = ({
  token,
  isWorkshopSignedIn,
  onBackToWorkshop,
}) => {
  const [consulta, setConsulta] = useState<PublicConsulta | null>(null);
  const [versions, setVersions] = useState<BudgetVersion[]>([]);
  const [decisions, setDecisions] = useState<Record<number, VersionDecision>>({});
  const [timeline, setTimeline] = useState<TimelineEvent[]>([]);
  const [versionItemsMap, setVersionItemsMap] = useState<Record<number, BudgetVersionItem[]>>({});
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  // Fluxo de confirmação antes de gravar
  const [pendingDecision, setPendingDecision] = useState<DecisionValue | null>(null);
  const [rejectionReason, setRejectionReason] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);
  const [showOldVersions, setShowOldVersions] = useState(false);
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), 60_000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    setLoading(true);
    setNotFound(false);
    setPendingDecision(null);
    setRejectionReason('');
    setActionError(null);

    const unsub = subscribePublicConsulta(token, {
      onConsulta: (data) => {
        setConsulta(data);
        setLoading(false);
        if (data) setNotFound(false);
      },
      onVersions: setVersions,
      onDecisions: setDecisions,
      onTimeline: setTimeline,
      onMissingOrInvalid: () => {
        setLoading(false);
        setNotFound(true);
      },
    });

    return () => unsub();
  }, [token]);

  useEffect(() => {
    let active = true;
    for (const v of versions) {
      if (!versionItemsMap[v.versionNumber]) {
        void fetchVersionItems(token, v.versionNumber).then((items) => {
          if (active) {
            setVersionItemsMap((prev) => ({ ...prev, [v.versionNumber]: items }));
          }
        });
      }
    }
    return () => {
      active = false;
    };
  }, [versions, token, versionItemsMap]);

  const handleConfirmDecision = async () => {
    if (!consulta || !pendingDecision) return;
    setSubmitting(true);
    setActionError(null);
    try {
      await submitClientDecision({
        token: consulta.token,
        currentVersion: consulta.currentVersion,
        decision: pendingDecision,
        reason: rejectionReason,
      });
      setPendingDecision(null);
      setRejectionReason('');
    } catch (err) {
      setActionError(
        err instanceof Error
          ? err.message
          : 'Não foi possível registrar a sua decisão. Tente novamente.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50">
        <header className="bg-navy-900 text-white h-14 px-4 flex items-center">
          <div className="max-w-3xl mx-auto w-full flex items-center gap-2 font-semibold">
            <Wrench className="w-4 h-4 text-blue-400" />
            <span>Oficina em Dia</span>
          </div>
        </header>
        <main className="max-w-3xl mx-auto px-4 py-8 space-y-4">
          <div className="h-28 bg-white border border-slate-200 rounded-xl animate-pulse" />
          <div className="h-64 bg-white border border-slate-200 rounded-xl animate-pulse" />
        </main>
      </div>
    );
  }

  if (notFound || !consulta) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col">
        <header className="bg-navy-900 text-white h-14 px-4 flex items-center justify-between">
          <div className="max-w-3xl mx-auto w-full flex items-center justify-between">
            <div className="flex items-center gap-2 font-semibold">
              <Wrench className="w-4 h-4 text-blue-400" />
              <span>Oficina em Dia</span>
            </div>
            {isWorkshopSignedIn && (
              <button
                type="button"
                onClick={onBackToWorkshop}
                className="text-xs text-blue-300 hover:text-white cursor-pointer"
              >
                Voltar ao painel da oficina
              </button>
            )}
          </div>
        </header>
        <main className="flex-1 flex items-center justify-center p-4">
          <div className="max-w-md w-full bg-white border border-slate-200 rounded-xl p-6 text-center">
            <AlertCircle className="w-8 h-8 text-amber-600 mx-auto mb-3" />
            <h1 className="text-lg font-semibold text-navy-900 mb-2">
              Link de consulta indisponível
            </h1>
            <p className="text-sm text-slate-600 leading-relaxed mb-5">
              O endereço pode estar incompleto, ainda não publicado ou revogado pela oficina. Peça um link válido ao atendimento.
            </p>
            {isWorkshopSignedIn && (
              <button
                type="button"
                onClick={onBackToWorkshop}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-navy-900 text-white text-sm font-medium cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" />
                Voltar ao painel da oficina
              </button>
            )}
          </div>
        </main>
      </div>
    );
  }

  const currentVersionObj = versions.find((v) => v.versionNumber === consulta.currentVersion);
  const expiry = expiresAt(currentVersionObj?.createdAt);
  const proposalExpired = isExpired(currentVersionObj?.createdAt, now);
  const currentItems = versionItemsMap[consulta.currentVersion] ?? [];
  const previousVersions = versions.filter((v) => v.versionNumber !== consulta.currentVersion);
  const currentDecision = decisions[consulta.currentVersion];
  const isWaitingDecision =
    consulta.status === 'AGUARDANDO_APROVACAO'
    && Boolean(currentVersionObj)
    && !proposalExpired
    && !currentDecision;
  const activeStep = getStepIndex(consulta.status);

  return (
    <div className="min-h-screen bg-slate-50 pb-12">
      {/* Cabeçalho simples de consulta pública */}
      <header className="bg-navy-900 text-white border-b border-navy-800">
        <div className="max-w-3xl mx-auto px-4 py-3.5 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5 min-w-0">
            <Wrench className="w-4 h-4 text-blue-400 shrink-0" aria-hidden="true" />
            <span className="font-semibold text-sm sm:text-base whitespace-nowrap truncate">
              Oficina em Dia
            </span>
          </div>
          {isWorkshopSignedIn ? (
            <button
              type="button"
              onClick={onBackToWorkshop}
              className="inline-flex items-center gap-1 text-xs font-medium text-blue-300 hover:text-white whitespace-nowrap shrink-0 cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Painel da oficina
            </button>
          ) : (
            <span className="text-xs text-slate-300 whitespace-nowrap shrink-0">
              Consulta do cliente
            </span>
          )}
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-4 pt-6 space-y-5">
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

        {/* Orçamento vigente */}
        <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between gap-4">
            <div>
              <h2 className="text-base font-semibold text-navy-900">
                Orçamento vigente (v{consulta.currentVersion})
              </h2>
              <p className="text-xs text-slate-500">
                Publicado em {formatDateTimeBR(currentVersionObj?.createdAt)}
              </p>
              {expiry && (
                <p className={`text-xs ${proposalExpired ? 'text-red-700' : 'text-slate-500'}`}>
                  {proposalExpired ? 'Venceu em' : 'Válido até'} {expiry.toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' })}
                </p>
              )}
            </div>
            <div className="text-right">
              <span className="text-xs text-slate-500 block">Total</span>
              <span className="text-lg sm:text-xl font-bold text-navy-900 font-mono tabular-nums">
                {formatCurrencyBRL(consulta.currentTotalCents)}
              </span>
            </div>
          </div>

          {/* Lista responsiva no celular + tabela no desktop */}
          <div className="divide-y divide-slate-100 sm:hidden">
            {currentItems.map((item) => (
              <div key={item.id} className="p-4 flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <span className="text-[11px] font-medium text-slate-500 block">
                    {item.kind === 'PECA' ? 'Peça' : 'Serviço'}
                  </span>
                  <p className="text-sm font-medium text-slate-900">{item.description}</p>
                  <p className="text-xs text-slate-500 font-mono tabular-nums mt-0.5">
                    {item.quantity} × {formatCurrencyBRL(item.unitPriceCents)}
                  </p>
                </div>
                <span className="text-sm font-semibold text-navy-900 font-mono tabular-nums shrink-0">
                  {formatCurrencyBRL(item.totalCents)}
                </span>
              </div>
            ))}
          </div>

          <div className="hidden sm:block overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-xs font-medium text-slate-500">
                  <th className="py-2.5 px-5">Tipo</th>
                  <th className="py-2.5 px-3">Descrição</th>
                  <th className="py-2.5 px-3 text-right">Qtd</th>
                  <th className="py-2.5 px-3 text-right">Unitário</th>
                  <th className="py-2.5 px-5 text-right">Subtotal</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {currentItems.map((item) => (
                  <tr key={item.id}>
                    <td className="py-3 px-5 text-xs font-medium text-slate-600">
                      {item.kind === 'PECA' ? 'Peça' : 'Serviço'}
                    </td>
                    <td className="py-3 px-3 text-slate-900">{item.description}</td>
                    <td className="py-3 px-3 text-right font-mono tabular-nums text-slate-700">
                      {item.quantity}
                    </td>
                    <td className="py-3 px-3 text-right font-mono tabular-nums text-slate-700">
                      {formatCurrencyBRL(item.unitPriceCents)}
                    </td>
                    <td className="py-3 px-5 text-right font-mono tabular-nums font-medium text-slate-900">
                      {formatCurrencyBRL(item.totalCents)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="px-5 py-3.5 bg-slate-50 border-t border-slate-200 flex items-center justify-between">
            <span className="text-sm font-medium text-slate-700">
              Total da versão v{consulta.currentVersion}
            </span>
            <span className="text-lg font-bold text-navy-900 font-mono tabular-nums">
              {formatCurrencyBRL(consulta.currentTotalCents)}
            </span>
          </div>
        </section>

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

        {/* Versões anteriores preservadas (somente leitura) */}
        {previousVersions.length > 0 && (
          <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
            <button
              type="button"
              onClick={() => setShowOldVersions((prev) => !prev)}
              className="w-full px-5 py-3.5 flex items-center justify-between text-left hover:bg-slate-50 cursor-pointer"
            >
              <span className="text-sm font-semibold text-navy-900">
                Versões anteriores ({previousVersions.length})
              </span>
              {showOldVersions ? (
                <ChevronUp className="w-4 h-4 text-slate-400" />
              ) : (
                <ChevronDown className="w-4 h-4 text-slate-400" />
              )}
            </button>

            {showOldVersions && (
              <div className="divide-y divide-slate-200 border-t border-slate-200">
                {previousVersions.map((ver) => {
                  const dec = decisions[ver.versionNumber];
                  const items = versionItemsMap[ver.versionNumber] ?? [];
                  return (
                    <div key={ver.id} className="p-5 bg-slate-50/60 space-y-2.5">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="text-xs font-mono font-semibold text-slate-800">
                          Versão v{ver.versionNumber} (encerrada)
                        </span>
                        <span className="text-xs font-mono tabular-nums font-semibold text-slate-900">
                          {formatCurrencyBRL(ver.totalCents)}
                        </span>
                      </div>
                      {dec && (
                        <p className="text-xs text-red-700">
                          Decisão registrada: {dec.decision === 'RECUSADO' ? 'Recusado' : 'Aprovado'} em{' '}
                          {formatDateTimeBR(dec.createdAt)}
                          {dec.reason ? ` — “${dec.reason}”` : ''}
                        </p>
                      )}
                      <ul className="text-xs text-slate-600 space-y-1">
                        {items.map((it) => (
                          <li key={it.id} className="flex justify-between gap-2">
                            <span>
                              {it.description} ({it.quantity}x)
                            </span>
                            <span className="font-mono tabular-nums">
                              {formatCurrencyBRL(it.totalCents)}
                            </span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        )}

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
      </main>
    </div>
  );
};
