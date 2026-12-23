import React, { useEffect, useMemo, useState } from 'react';
import { isExpired } from '../domain/proposalPolicy';
import {
  ArrowLeft,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Copy,
  ExternalLink,
  Lock,
  Plus,
  Send,
  Trash2,
  XCircle,
} from 'lucide-react';
import {
  addDraftItem,
  advanceOrderStatus,
  deleteDraftServiceOrder,
  fetchVersionItems,
  publishBudgetVersion,
  recordDeliveryCorrection,
  revokePublicLink,
  removeDraftItem,
  subscribeDraftItems,
  subscribePublicConsulta,
  updateDraftItem,
  updateServiceOrderInfo,
} from '../services/workshopService';
import {
  computeItemTotalCents,
  formatCurrencyBRL,
  formatDateTimeBR,
  normalizePlate,
  STATUS_DOT_COLOR,
  STATUS_LABELS,
  STATUS_TEXT_COLOR,
  VALIDATION_LIMITS,
  type BudgetVersion,
  type BudgetVersionItem,
  type DraftBudgetItem,
  type ItemKind,
  type PublicConsulta,
  type ServiceOrder,
  type TimelineEvent,
  type VersionDecision,
} from '../types/workshop';

interface WorkshopOrderDetailProps {
  order: ServiceOrder;
  consulta: PublicConsulta | null;
  workshopName: string;
  operatorName: string;
  onBack: () => void;
  onOpenClientRoute: (token: string) => void;
}

export const WorkshopOrderDetail: React.FC<WorkshopOrderDetailProps> = ({
  order,
  consulta: propConsulta,
  workshopName,
  operatorName,
  onBack,
  onOpenClientRoute,
}) => {
  const [draftItems, setDraftItems] = useState<DraftBudgetItem[]>([]);
  const [liveConsulta, setLiveConsulta] = useState<PublicConsulta | null>(propConsulta);
  const [versions, setVersions] = useState<BudgetVersion[]>([]);
  const [decisions, setDecisions] = useState<Record<number, VersionDecision>>({});
  const [timeline, setTimeline] = useState<TimelineEvent[]>([]);
  const [versionItemsMap, setVersionItemsMap] = useState<Record<number, BudgetVersionItem[]>>({});
  const [expandedVersion, setExpandedVersion] = useState<number | null>(null);

  // Formulário de edição do atendimento
  const [editingInfo, setEditingInfo] = useState(false);
  const [clientName, setClientName] = useState(order.clientName);
  const [clientContact, setClientContact] = useState(order.clientContact);
  const [vehicleModel, setVehicleModel] = useState(order.vehicleModel);
  const [vehiclePlate, setVehiclePlate] = useState(order.vehiclePlate);
  const [vehicleYear, setVehicleYear] = useState(order.vehicleYear);
  const [reportedIssue, setReportedIssue] = useState(order.reportedIssue);
  const [diagnosis, setDiagnosis] = useState(order.diagnosis);
  const [versionNotes, setVersionNotes] = useState('');

  // Novo item do orçamento
  const [newKind, setNewKind] = useState<ItemKind>('SERVICO');
  const [newDesc, setNewDesc] = useState('');
  const [newQty, setNewQty] = useState('1');
  const [newPriceBRL, setNewPriceBRL] = useState('');

  // Estados de UI
  const [copied, setCopied] = useState(false);
  const [busyAction, setBusyAction] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const [confirmDeleteDraft, setConfirmDeleteDraft] = useState(false);
  const [deliveryRecipient, setDeliveryRecipient] = useState('');
  const [deliveryRole, setDeliveryRole] = useState<'PROPRIETARIO' | 'REPRESENTANTE'>('PROPRIETARIO');
  const [deliveryConfirmed, setDeliveryConfirmed] = useState(false);
  const [deliveryCorrection, setDeliveryCorrection] = useState('');
  const [deliveryReopen, setDeliveryReopen] = useState(false);
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), 60_000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    setClientName(order.clientName);
    setClientContact(order.clientContact);
    setVehicleModel(order.vehicleModel);
    setVehiclePlate(order.vehiclePlate);
    setVehicleYear(order.vehicleYear);
    setReportedIssue(order.reportedIssue);
    setDiagnosis(order.diagnosis);
  }, [order]);

  useEffect(() => {
    setLiveConsulta(propConsulta);
  }, [propConsulta]);

  useEffect(() => {
    const unsubDrafts = subscribeDraftItems(order.id, order.ownerUid, setDraftItems);
    return () => unsubDrafts();
  }, [order.id, order.ownerUid]);

  useEffect(() => {
    if (!propConsulta && order.currentVersion === 0) {
      return;
    }
    const unsub = subscribePublicConsulta(order.publicToken, {
      onConsulta: (c) => setLiveConsulta(c),
      onVersions: (vs) => {
        setVersions(vs);
        if (vs.length > 0) {
          setExpandedVersion((prev) => prev ?? vs[0].versionNumber);
        }
      },
      onDecisions: setDecisions,
      onTimeline: setTimeline,
    });
    return () => unsub();
  }, [order.publicToken, order.currentVersion, propConsulta]);

  useEffect(() => {
    let active = true;
    for (const v of versions) {
      if (!versionItemsMap[v.versionNumber]) {
        void fetchVersionItems(order.publicToken, v.versionNumber).then((items) => {
          if (active) {
            setVersionItemsMap((prev) => ({ ...prev, [v.versionNumber]: items }));
          }
        });
      }
    }
    return () => {
      active = false;
    };
  }, [versions, order.publicToken, versionItemsMap]);

  const effectiveConsulta = liveConsulta ?? propConsulta;
  const liveStatus = effectiveConsulta ? effectiveConsulta.status : order.status;
  const liveVersion = effectiveConsulta ? effectiveConsulta.currentVersion : order.currentVersion;
  const currentVersion = versions.find((v) => v.versionNumber === liveVersion);
  const proposalExpired = liveStatus === 'AGUARDANDO_APROVACAO'
    && isExpired(currentVersion?.createdAt, now);
  const canEditBudget = !effectiveConsulta?.revokedAt && (liveStatus === 'RASCUNHO'
    || liveStatus === 'RECUSADO'
    || liveStatus === 'EM_EXECUCAO'
    || proposalExpired);
  const nextVersionNumber = effectiveConsulta ? effectiveConsulta.currentVersion + 1 : 1;

  const draftTotalCents = useMemo(
    () => draftItems.reduce((sum, item) => sum + item.totalCents, 0),
    [draftItems]
  );

  const publicUrl = `${window.location.origin}/consulta/${order.publicToken}`;

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(publicUrl);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setFeedback({ type: 'err', text: 'Não foi possível copiar automaticamente. Selecione o link e copie.' });
    }
  };

  const handleSaveInfo = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusyAction('info');
    setFeedback(null);
    try {
      await updateServiceOrderInfo(order.id, workshopName, {
        clientName,
        clientContact,
        vehicleModel,
        vehiclePlate: normalizePlate(vehiclePlate),
        vehicleYear: Number(vehicleYear),
        reportedIssue,
        diagnosis,
      });
      setEditingInfo(false);
      setFeedback({ type: 'ok', text: 'Dados do atendimento atualizados.' });
    } catch (err) {
      setFeedback({ type: 'err', text: err instanceof Error ? err.message : 'Erro ao atualizar dados.' });
    } finally {
      setBusyAction(null);
    }
  };

  const handleAddItem = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);
    const parsedPrice = Number(newPriceBRL.replace(',', '.'));
    const unitPriceCents = Number.isFinite(parsedPrice) && parsedPrice >= 0 ? Math.round(parsedPrice * 100) : 0;
    const qty = Number(newQty.replace(',', '.'));
    if (!Number.isFinite(qty) || qty <= 0) {
      setFeedback({ type: 'err', text: 'Informe uma quantidade maior que zero.' });
      return;
    }
    setBusyAction('addItem');
    try {
      await addDraftItem(
        order.id,
        order.ownerUid,
        {
          kind: newKind,
          description: newDesc,
          quantity: qty,
          unitPriceCents,
        },
        draftItems.length
      );
      setNewDesc('');
      setNewQty('1');
      setNewPriceBRL('');
    } catch (err) {
      setFeedback({ type: 'err', text: err instanceof Error ? err.message : 'Erro ao adicionar item.' });
    } finally {
      setBusyAction(null);
    }
  };

  const handleQuickItemUpdate = async (
    item: DraftBudgetItem,
    patch: Partial<{ kind: ItemKind; description: string; quantity: number; unitPriceCents: number }>
  ) => {
    try {
      await updateDraftItem(
        order.id,
        item.id,
        {
          kind: patch.kind ?? item.kind,
          description: patch.description ?? item.description,
          quantity: patch.quantity ?? item.quantity,
          unitPriceCents: patch.unitPriceCents ?? item.unitPriceCents,
        },
        item.sortOrder
      );
    } catch (err) {
      setFeedback({ type: 'err', text: err instanceof Error ? err.message : 'Erro ao atualizar linha.' });
    }
  };

  const handleRemoveItem = async (itemId: string) => {
    setBusyAction(`del_${itemId}`);
    try {
      await removeDraftItem(order.id, itemId);
    } catch (err) {
      setFeedback({ type: 'err', text: err instanceof Error ? err.message : 'Erro ao remover linha.' });
    } finally {
      setBusyAction(null);
    }
  };

  const handlePublishVersion = async () => {
    setFeedback(null);
    setBusyAction('publish');
    try {
      const publishedVersion = await publishBudgetVersion({
        order,
        consulta: effectiveConsulta,
        items: draftItems,
        notes: versionNotes,
        diagnosis,
        workshopName,
      });
      setVersionNotes('');
      setExpandedVersion(publishedVersion);
      setFeedback({
        type: 'ok',
        text: `Orçamento v${publishedVersion} publicado. O link do cliente já exibe esta versão.`,
      });
    } catch (err) {
      setFeedback({
        type: 'err',
        text: err instanceof Error ? err.message : 'Erro ao publicar orçamento.',
      });
    } finally {
      setBusyAction(null);
    }
  };

  const handleAdvanceStatus = async (nextStatus: 'EM_EXECUCAO' | 'PRONTO_ENTREGA' | 'ENTREGUE') => {
    if (!effectiveConsulta) return;
    if (nextStatus === 'ENTREGUE' && !deliveryConfirmed) {
      setFeedback({ type: 'err', text: 'Confirme a retirada antes de registrar a entrega.' });
      return;
    }
    setFeedback(null);
    setBusyAction(nextStatus);
    try {
      await advanceOrderStatus({
        order,
        consulta: effectiveConsulta,
        nextStatus,
        deliveryRecipient,
        deliveryRole,
        operatorName,
      });
      if (nextStatus === 'ENTREGUE') setDeliveryConfirmed(false);
      setFeedback({ type: 'ok', text: `Status atualizado para "${STATUS_LABELS[nextStatus]}".` });
    } catch (err) {
      setFeedback({
        type: 'err',
        text: err instanceof Error ? err.message : 'Erro ao atualizar status.',
      });
    } finally {
      setBusyAction(null);
    }
  };

  const handleDeliveryCorrection = async () => {
    if (!effectiveConsulta) return;
    setBusyAction('correction');
    setFeedback(null);
    try {
      await recordDeliveryCorrection(order, effectiveConsulta, operatorName, deliveryCorrection, deliveryReopen);
      setDeliveryCorrection('');
      setDeliveryReopen(false);
      setFeedback({ type: 'ok', text: deliveryReopen
        ? 'Entrega desfeita. O veículo voltou a Pronto para entrega; o histórico foi preservado.'
        : 'Retificação registrada sem apagar o histórico anterior.' });
    } catch (err) {
      setFeedback({ type: 'err', text: err instanceof Error ? err.message : 'Erro ao registrar correção.' });
    } finally {
      setBusyAction(null);
    }
  };

  const handleRevokeLink = async () => {
    if (!effectiveConsulta || !window.confirm('Revogar definitivamente o acesso do cliente por este link? O histórico será preservado para a oficina.')) return;
    setBusyAction('revoke');
    setFeedback(null);
    try {
      await revokePublicLink(effectiveConsulta);
      setFeedback({ type: 'ok', text: 'Link revogado. Para compartilhar uma nova proposta, abra outro atendimento.' });
    } catch (err) {
      setFeedback({ type: 'err', text: err instanceof Error ? err.message : 'Erro ao revogar o link.' });
    } finally {
      setBusyAction(null);
    }
  };

  const handleDeleteDraft = async () => {
    setBusyAction('deleteOrder');
    try {
      await deleteDraftServiceOrder(order.id);
      onBack();
    } catch (err) {
      setFeedback({
        type: 'err',
        text: err instanceof Error ? err.message : 'Não foi possível excluir o rascunho.',
      });
      setBusyAction(null);
    }
  };

  const currentPublishedItems =
    liveVersion > 0 ? versionItemsMap[liveVersion] ?? [] : [];

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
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

      {feedback && (
        <div
          className={`mb-6 p-4 rounded-xl border text-sm ${
            feedback.type === 'ok'
              ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
              : 'bg-red-50 border-red-200 text-red-900'
          }`}
        >
          {feedback.text}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Coluna principal (8 cols): Diagnóstico, Editor / Versão Vigente e Histórico */}
        <div className="lg:col-span-8 space-y-6">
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

          {/* Editor disponível para rascunho, recusa, vencimento e aditivo. */}
          {canEditBudget ? (
            <section className="bg-white border border-slate-200 rounded-xl p-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4">
                <div>
                  <h2 className="text-base font-semibold text-navy-900">
                    {proposalExpired
                      ? `Renovar proposta — Orçamento v${nextVersionNumber}`
                      : liveStatus === 'EM_EXECUCAO'
                        ? `Propor serviço adicional — Orçamento v${nextVersionNumber}`
                        : liveStatus === 'RECUSADO'
                          ? `Preparar nova proposta — Orçamento v${nextVersionNumber}`
                          : 'Montagem do orçamento — Versão v1'}
                  </h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    {proposalExpired
                      ? `A v${liveVersion} venceu. A nova versão exige outra decisão do cliente.`
                      : liveStatus === 'EM_EXECUCAO'
                        ? 'Ao publicar o aditivo, a execução será pausada até nova aprovação.'
                        : liveStatus === 'RECUSADO'
                          ? `A versão v${liveVersion} e a recusa permanecem no histórico.`
                          : 'Adicione peças e serviços antes de publicar a proposta.'}
                  </p>
                </div>
                <div className="text-right">
                  <span className="text-xs text-slate-500 block">Total da proposta</span>
                  <span className="text-xl font-bold text-navy-900 font-mono tabular-nums">
                    {formatCurrencyBRL(draftTotalCents)}
                  </span>
                </div>
              </div>

              {/* Lista editável de itens */}
              {draftItems.length > 0 ? (
                <div className="overflow-x-auto border border-slate-200 rounded-lg mb-5">
                  <table className="w-full text-left border-collapse text-sm">
                    <thead>
                      <tr className="bg-slate-50 border-b border-slate-200 text-xs font-medium text-slate-500">
                        <th className="py-2.5 px-3">Tipo</th>
                        <th className="py-2.5 px-3">Descrição</th>
                        <th className="py-2.5 px-3 w-20 text-right">Qtd</th>
                        <th className="py-2.5 px-3 w-28 text-right">Unit. (R$)</th>
                        <th className="py-2.5 px-3 text-right">Subtotal</th>
                        <th className="py-2.5 px-2 w-10" />
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {draftItems.map((item) => (
                        <DraftItemRow
                          key={item.id}
                          item={item}
                          onUpdate={handleQuickItemUpdate}
                          onRemove={handleRemoveItem}
                          removing={busyAction === `del_${item.id}`}
                        />
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="p-6 border border-dashed border-slate-300 rounded-lg text-center text-sm text-slate-500 mb-5">
                  Nenhuma peça ou serviço adicionado ainda. Use o formulário abaixo para incluir a primeira linha.
                </div>
              )}

              {/* Formulário para adicionar linha */}
              <form
                onSubmit={handleAddItem}
                className="p-4 rounded-lg bg-slate-50 border border-slate-200 mb-5"
              >
                <p className="text-xs font-medium text-slate-700 mb-3">Adicionar linha ao orçamento</p>
                <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
                  <div className="sm:col-span-2">
                    <select
                      aria-label="Tipo do item"
                      value={newKind}
                      onChange={(e) => setNewKind(e.target.value as ItemKind)}
                      className="w-full px-2.5 py-2 text-sm bg-white border border-slate-300 rounded-lg"
                    >
                      <option value="PECA">Peça</option>
                      <option value="SERVICO">Serviço</option>
                    </select>
                  </div>
                  <div className="sm:col-span-5">
                    <input
                      type="text"
                      required
                      maxLength={VALIDATION_LIMITS.ITEM_DESC_MAX}
                      value={newDesc}
                      onChange={(e) => setNewDesc(e.target.value)}
                      placeholder="Ex: Jogo de pastilhas dianteiras"
                      className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <input
                      type="number"
                      step="0.1"
                      min="0.1"
                      max="1000"
                      required
                      value={newQty}
                      onChange={(e) => setNewQty(e.target.value)}
                      placeholder="Qtd"
                      aria-label="Quantidade"
                      className="w-full px-3 py-2 text-sm font-mono tabular-nums bg-white border border-slate-300 rounded-lg text-right"
                    />
                  </div>
                  <div className="sm:col-span-3">
                    <input
                      type="number"
                      step="0.01"
                      min="0"
                      required
                      value={newPriceBRL}
                      onChange={(e) => setNewPriceBRL(e.target.value)}
                      placeholder="Unitário R$"
                      aria-label="Preço unitário em reais"
                      className="w-full px-3 py-2 text-sm font-mono tabular-nums bg-white border border-slate-300 rounded-lg text-right"
                    />
                  </div>
                </div>
                <div className="mt-3 flex justify-end">
                  <button
                    type="submit"
                    disabled={busyAction === 'addItem' || draftItems.length >= VALIDATION_LIMITS.MAX_ITEMS_PER_VERSION}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-blue-700 hover:bg-blue-600 disabled:opacity-50 text-white text-xs font-medium cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{busyAction === 'addItem' ? 'Adicionando...' : 'Incluir linha'}</span>
                  </button>
                </div>
              </form>

              {/* Observações da versão + Botão Publicar */}
              <div className="space-y-4 pt-3 border-t border-slate-100">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Observações da versão v{nextVersionNumber} (opcional)
                  </label>
                  <input
                    type="text"
                    maxLength={VALIDATION_LIMITS.NOTES_MAX}
                    value={versionNotes}
                    onChange={(e) => setVersionNotes(e.target.value)}
                    placeholder="Ex: Garantia de 90 dias. Previsão de entrega no mesmo dia após aprovação."
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                  />
                </div>

                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <p className="text-xs text-slate-500">
                    Ao publicar, a versão v{nextVersionNumber} fica imutável para avaliação do cliente.
                  </p>
                  <button
                    type="button"
                    onClick={handlePublishVersion}
                    disabled={busyAction === 'publish' || draftItems.length === 0}
                    className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg bg-navy-900 hover:bg-navy-800 disabled:opacity-50 text-white text-sm font-medium cursor-pointer whitespace-nowrap shrink-0"
                  >
                    <Send className="w-4 h-4" aria-hidden="true" />
                    <span>
                      {busyAction === 'publish'
                        ? 'Publicando...'
                        : `Publicar orçamento v${nextVersionNumber}`}
                    </span>
                  </button>
                </div>
              </div>
            </section>
          ) : (
            /* Versão vigente bloqueada (AGUARDANDO_APROVACAO, APROVADO, EM_EXECUCAO, PRONTO_ENTREGA, ENTREGUE) */
            <section className="bg-white border border-slate-200 rounded-xl p-6">
              <div className="flex items-center justify-between gap-4 mb-4">
                <div>
                  <h2 className="text-base font-semibold text-navy-900">
                    Orçamento vigente — v{liveVersion}
                  </h2>
                  <p className="text-xs text-slate-500">
                    Versão publicada e congelada para rastreabilidade da decisão do cliente.
                  </p>
                </div>
                <div className="text-right">
                  <span className="text-xs text-slate-500 block">Total aprovado/publicado</span>
                  <span className="text-xl font-bold text-navy-900 font-mono tabular-nums">
                    {effectiveConsulta ? formatCurrencyBRL(effectiveConsulta.currentTotalCents) : '—'}
                  </span>
                </div>
              </div>

              <div className="overflow-x-auto border border-slate-200 rounded-lg">
                <table className="w-full text-left border-collapse text-sm">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-200 text-xs font-medium text-slate-500">
                      <th className="py-2.5 px-3">Tipo</th>
                      <th className="py-2.5 px-3">Descrição</th>
                      <th className="py-2.5 px-3 text-right">Qtd</th>
                      <th className="py-2.5 px-3 text-right">Unitário</th>
                      <th className="py-2.5 px-3 text-right">Subtotal</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {currentPublishedItems.map((item) => (
                      <tr key={item.id}>
                        <td className="py-2.5 px-3 text-xs font-medium text-slate-600">
                          {item.kind === 'PECA' ? 'Peça' : 'Serviço'}
                        </td>
                        <td className="py-2.5 px-3 text-slate-900">{item.description}</td>
                        <td className="py-2.5 px-3 text-right font-mono tabular-nums text-slate-700">
                          {item.quantity}
                        </td>
                        <td className="py-2.5 px-3 text-right font-mono tabular-nums text-slate-700">
                          {formatCurrencyBRL(item.unitPriceCents)}
                        </td>
                        <td className="py-2.5 px-3 text-right font-mono tabular-nums font-medium text-slate-900">
                          {formatCurrencyBRL(item.totalCents)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          )}

          {/* Card 3: Histórico de versões preservadas (v1, v2...) */}
          {versions.length > 0 && (
            <section className="bg-white border border-slate-200 rounded-xl p-6">
              <h2 className="text-base font-semibold text-navy-900 mb-4">
                Histórico de versões e decisões
              </h2>
              <div className="divide-y divide-slate-200 border border-slate-200 rounded-lg">
                {versions.map((ver) => {
                  const dec = decisions[ver.versionNumber];
                  const isOpen = expandedVersion === ver.versionNumber;
                  const items = versionItemsMap[ver.versionNumber] ?? [];
                  return (
                    <div key={ver.id}>
                      <button
                        type="button"
                        onClick={() => setExpandedVersion(isOpen ? null : ver.versionNumber)}
                        className="w-full px-4 py-3 flex items-center justify-between gap-4 hover:bg-slate-50 text-left cursor-pointer"
                      >
                        <div className="flex flex-wrap items-center gap-2.5 text-sm">
                          <span className="font-mono font-semibold text-navy-900">
                            v{ver.versionNumber}
                          </span>
                          <span aria-hidden="true" className="text-slate-300">·</span>
                          <span className="font-mono tabular-nums font-medium text-slate-800">
                            {formatCurrencyBRL(ver.totalCents)}
                          </span>
                          <span aria-hidden="true" className="text-slate-300">·</span>
                          {dec ? (
                            <span
                              className={`text-xs font-medium ${
                                dec.decision === 'APROVADO' ? 'text-emerald-700' : 'text-red-700'
                              }`}
                            >
                              {dec.decision === 'APROVADO' ? 'Aprovado' : 'Recusado'} em{' '}
                              {formatDateTimeBR(dec.createdAt)}
                            </span>
                          ) : (
                            <span className="text-xs font-medium text-amber-700">
                              Aguardando decisão
                            </span>
                          )}
                        </div>
                        {isOpen ? (
                          <ChevronUp className="w-4 h-4 text-slate-400 shrink-0" />
                        ) : (
                          <ChevronDown className="w-4 h-4 text-slate-400 shrink-0" />
                        )}
                      </button>

                      {isOpen && (
                        <div className="px-4 pb-4 pt-2 bg-slate-50/70 border-t border-slate-100 space-y-3">
                          {ver.notes && (
                            <p className="text-xs text-slate-600">
                              <span className="font-medium text-slate-700">Observações:</span>{' '}
                              {ver.notes}
                            </p>
                          )}
                          {dec?.decision === 'RECUSADO' && dec.reason && (
                            <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-800">
                              <span className="font-semibold">Motivo da recusa do cliente:</span>{' '}
                              {dec.reason}
                            </div>
                          )}
                          <ul className="divide-y divide-slate-200 text-xs bg-white border border-slate-200 rounded-lg">
                            {items.map((it) => (
                              <li
                                key={it.id}
                                className="px-3 py-2 flex items-center justify-between gap-2"
                              >
                                <span className="text-slate-800">
                                  <span className="text-slate-500 mr-1.5">
                                    [{it.kind === 'PECA' ? 'Peça' : 'Serviço'}]
                                  </span>
                                  {it.description} ({it.quantity}x)
                                </span>
                                <span className="font-mono tabular-nums font-medium text-slate-900">
                                  {formatCurrencyBRL(it.totalCents)}
                                </span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </section>
          )}
        </div>

        {/* Coluna lateral (4 cols): Link público, Decisão, Execução e Linha do tempo */}
        <aside className="lg:col-span-4 space-y-6">
          {/* Card A: Link público do cliente */}
          <section className="bg-white border border-slate-200 rounded-xl p-5">
            <h2 className="text-sm font-semibold text-navy-900 mb-1">
              Link individual do cliente
            </h2>
            <p className="text-xs text-slate-500 mb-3 leading-relaxed">
              {effectiveConsulta?.revokedAt
                ? 'Acesso do cliente revogado. O histórico permanece disponível para a oficina.'
                : liveVersion === 0
                ? 'O link já foi gerado com token seguro. Publique a v1 para que o cliente visualize o orçamento.'
                : 'Compartilhe este endereço com o proprietário do veículo. Não exige login.'}
            </p>

            <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-200 font-mono text-xs text-slate-700 break-all mb-3">
              {publicUrl}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleCopyLink}
                disabled={Boolean(effectiveConsulta?.revokedAt)}
                className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-navy-900 hover:bg-navy-800 text-white text-xs font-medium cursor-pointer whitespace-nowrap"
              >
                {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copied ? 'Link copiado' : 'Copiar link'}</span>
              </button>
              <button
                type="button"
                onClick={() => onOpenClientRoute(order.publicToken)}
                disabled={Boolean(effectiveConsulta?.revokedAt)}
                className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 text-xs font-medium cursor-pointer whitespace-nowrap"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                <span>Abrir visão do cliente</span>
              </button>
            </div>
            {effectiveConsulta && !effectiveConsulta.revokedAt && (
              <button type="button" onClick={handleRevokeLink} disabled={busyAction !== null}
                className="mt-3 text-xs text-red-700 underline disabled:opacity-50">
                Revogar acesso por este link
              </button>
            )}
          </section>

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
        </aside>
      </div>
    </main>
  );
};

interface DraftItemRowProps {
  item: DraftBudgetItem;
  onUpdate: (
    item: DraftBudgetItem,
    patch: Partial<{ kind: ItemKind; description: string; quantity: number; unitPriceCents: number }>
  ) => Promise<void>;
  onRemove: (itemId: string) => Promise<void>;
  removing: boolean;
}

const DraftItemRow: React.FC<DraftItemRowProps> = ({ item, onUpdate, onRemove, removing }) => {
  const [desc, setDesc] = useState(item.description);
  const [qty, setQty] = useState(String(item.quantity));
  const [price, setPrice] = useState((item.unitPriceCents / 100).toFixed(2));

  useEffect(() => {
    setDesc(item.description);
    setQty(String(item.quantity));
    setPrice((item.unitPriceCents / 100).toFixed(2));
  }, [item]);

  const parsedQty = Number(qty.replace(',', '.'));
  const parsedPrice = Number(price.replace(',', '.'));
  const unitPriceCents =
    Number.isFinite(parsedPrice) && parsedPrice >= 0 ? Math.round(parsedPrice * 100) : item.unitPriceCents;
  const previewTotal = computeItemTotalCents(
    Number.isFinite(parsedQty) && parsedQty > 0 ? parsedQty : item.quantity,
    unitPriceCents
  );

  return (
    <tr>
      <td className="py-2 px-3">
        <select
          aria-label="Tipo"
          value={item.kind}
          onChange={(e) => void onUpdate(item, { kind: e.target.value as ItemKind })}
          className="px-2 py-1 text-xs border border-slate-200 rounded bg-white"
        >
          <option value="PECA">Peça</option>
          <option value="SERVICO">Serviço</option>
        </select>
      </td>
      <td className="py-2 px-3">
        <input
          type="text"
          value={desc}
          maxLength={VALIDATION_LIMITS.ITEM_DESC_MAX}
          onChange={(e) => setDesc(e.target.value)}
          onBlur={() => {
            if (desc.trim() && desc.trim() !== item.description) {
              void onUpdate(item, { description: desc.trim() });
            }
          }}
          className="w-full px-2 py-1 text-sm border border-transparent hover:border-slate-200 focus:border-blue-600 rounded focus:outline-none"
        />
      </td>
      <td className="py-2 px-3">
        <input
          type="number"
          step="0.1"
          min="0.1"
          max="1000"
          value={qty}
          onChange={(e) => setQty(e.target.value)}
          onBlur={() => {
            if (Number.isFinite(parsedQty) && parsedQty > 0 && parsedQty !== item.quantity) {
              void onUpdate(item, { quantity: parsedQty });
            }
          }}
          className="w-full px-2 py-1 text-sm font-mono tabular-nums text-right border border-transparent hover:border-slate-200 focus:border-blue-600 rounded focus:outline-none"
        />
      </td>
      <td className="py-2 px-3">
        <input
          type="number"
          step="0.01"
          min="0"
          value={price}
          onChange={(e) => setPrice(e.target.value)}
          onBlur={() => {
            if (unitPriceCents !== item.unitPriceCents) {
              void onUpdate(item, { unitPriceCents });
            }
          }}
          className="w-full px-2 py-1 text-sm font-mono tabular-nums text-right border border-transparent hover:border-slate-200 focus:border-blue-600 rounded focus:outline-none"
        />
      </td>
      <td className="py-2 px-3 text-right font-mono tabular-nums font-medium text-slate-900 whitespace-nowrap">
        {formatCurrencyBRL(previewTotal)}
      </td>
      <td className="py-2 px-2 text-right">
        <button
          type="button"
          onClick={() => void onRemove(item.id)}
          disabled={removing}
          aria-label="Remover item"
          className="p-1.5 text-slate-400 hover:text-red-600 rounded cursor-pointer"
        >
          <Trash2 className="w-4 h-4" />
        </button>
      </td>
    </tr>
  );
};
