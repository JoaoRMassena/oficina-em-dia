import React, { useEffect, useMemo, useRef, useState } from 'react';
import { isExpired } from '../../domain/proposalPolicy';
import {
  addDraftItem,
  advanceOrderStatus,
  deleteDraftServiceOrder,
  publishBudgetVersion,
  recordDeliveryCorrection,
  revokePublicLink,
  removeDraftItem,
  updateDraftItem,
  updateServiceOrderInfo,
} from '../../services/workshopService';
import {
  computeItemTotalCents,
  formatCurrencyBRL,
  formatDateTimeBR,
  normalizePlate,
  STATUS_LABELS,
  VALIDATION_LIMITS,
  type DraftBudgetItem,
  type ItemKind,
  type PublicConsulta,
  type ServiceOrder,
} from '../../types/workshop';
import { criarTrava } from '../../domain/trava';
import { useAgora } from '../useAgora';
import { useFichaDados } from './useFichaDados';

export interface WorkshopOrderDetailProps {
  order: ServiceOrder;
  consulta: PublicConsulta | null;
  workshopName: string;
  operatorName: string;
  onBack: () => void;
  onOpenClientRoute: (token: string) => void;
}

export function useFicha({
  order,
  consulta: propConsulta,
  workshopName,
  operatorName,
  onBack,
  onOpenClientRoute,
}: WorkshopOrderDetailProps) {
  const {
    draftItems, liveConsulta, versions, decisions, timeline, versionItemsMap, expandedVersion, setExpandedVersion,
  } = useFichaDados(order, propConsulta);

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
  const now = useAgora();
  // uma gravação por vez, mesmo com clique duplo
  const travar = useRef(criarTrava()).current;

  useEffect(() => {
    setClientName(order.clientName);
    setClientContact(order.clientContact);
    setVehicleModel(order.vehicleModel);
    setVehiclePlate(order.vehiclePlate);
    setVehicleYear(order.vehicleYear);
    setReportedIssue(order.reportedIssue);
    setDiagnosis(order.diagnosis);
  }, [order]);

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

  const execucaoIniciada = timeline.some((evento) => evento.type === 'EXECUCAO_INICIADA');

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

  return {
    order, operatorName, onBack, onOpenClientRoute,
    draftItems, liveConsulta, versions, decisions, timeline, versionItemsMap, expandedVersion, setExpandedVersion, editingInfo, setEditingInfo, clientName, setClientName, clientContact, setClientContact, vehicleModel, setVehicleModel, vehiclePlate, setVehiclePlate, vehicleYear, setVehicleYear, reportedIssue, setReportedIssue, diagnosis, setDiagnosis, versionNotes, setVersionNotes, newKind, setNewKind, newDesc, setNewDesc, newQty, setNewQty, newPriceBRL, setNewPriceBRL, copied, setCopied, busyAction, setBusyAction, feedback, setFeedback, confirmDeleteDraft, setConfirmDeleteDraft, deliveryRecipient, setDeliveryRecipient, deliveryRole, setDeliveryRole, deliveryConfirmed, setDeliveryConfirmed, deliveryCorrection, setDeliveryCorrection, deliveryReopen, setDeliveryReopen, now, execucaoIniciada, effectiveConsulta, liveStatus, liveVersion, currentVersion, proposalExpired, canEditBudget, nextVersionNumber, draftTotalCents, publicUrl, handleCopyLink, handleSaveInfo, handleAddItem, handleQuickItemUpdate, handleRemoveItem, handlePublishVersion: () => travar('publicar', handlePublishVersion),
    handleAdvanceStatus: (proximo: Parameters<typeof handleAdvanceStatus>[0]) => travar(proximo, () => handleAdvanceStatus(proximo)),
    handleDeliveryCorrection: () => travar('corrigir', handleDeliveryCorrection),
    handleRevokeLink, handleDeleteDraft, currentPublishedItems,
  };
}

export type Ficha = ReturnType<typeof useFicha>;
