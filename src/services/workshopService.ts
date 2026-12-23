import {
  collection,
  disableNetwork,
  doc,
  enableNetwork,
  getDoc,
  getDocs,
  onSnapshot,
  query,
  serverTimestamp,
  where,
  writeBatch,
  type Unsubscribe,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import { registroDeErro } from '../domain/erros';
import { isExpired } from '../domain/proposalPolicy';
import {
  generateDocId,
  VALIDATION_LIMITS,
  type BudgetVersion,
  type BudgetVersionItem,
  type DecisionValue,
  type PublicConsulta,
  type ServiceOrder,
  type TimelineEvent,
  type TimelineEventType,
  type VersionDecision,
} from '../types/workshop';
import { toMillis } from './comum';

export * from './rascunho';
export * from './perfil';
export * from './atendimentos';
export * from './publicacao';

export async function advanceOrderStatus(params: {
  order: ServiceOrder;
  consulta: PublicConsulta;
  nextStatus: 'EM_EXECUCAO' | 'PRONTO_ENTREGA' | 'ENTREGUE';
  deliveryRecipient?: string;
  deliveryRole?: 'PROPRIETARIO' | 'REPRESENTANTE';
  operatorName?: string;
}): Promise<void> {
  const { order, consulta, nextStatus, deliveryRecipient, deliveryRole, operatorName } = params;

  if (nextStatus === 'EM_EXECUCAO') {
    if (consulta.status !== 'APROVADO' || consulta.decidedVersion !== consulta.currentVersion) {
      throw new Error('Não é permitido iniciar a execução sem aprovação da versão vigente.');
    }
  } else if (nextStatus === 'PRONTO_ENTREGA') {
    if (consulta.status !== 'EM_EXECUCAO') {
      throw new Error('O veículo precisa estar "Em execução" antes de ficar pronto para entrega.');
    }
  } else if (nextStatus === 'ENTREGUE') {
    if (consulta.status !== 'PRONTO_ENTREGA') {
      throw new Error('O veículo precisa estar "Pronto para entrega" antes de registrar a entrega.');
    }
  }

  let eventType: TimelineEventType = 'EXECUCAO_INICIADA';
  let description = '';
  if (nextStatus === 'EM_EXECUCAO') {
    eventType = 'EXECUCAO_INICIADA';
    description = `Serviço iniciado na oficina (baseado na aprovação da v${consulta.currentVersion}).`;
  } else if (nextStatus === 'PRONTO_ENTREGA') {
    eventType = 'PRONTO_ENTREGA';
    description = 'Reparo concluído. Veículo pronto para retirada na oficina.';
  } else {
    const recipient = deliveryRecipient?.trim().slice(0, 80) ?? '';
    const operator = operatorName?.trim().slice(0, 80) ?? '';
    if (recipient.length < 2 || operator.length < 2 || !deliveryRole) {
      throw new Error('Informe quem retirou o veículo e confirme o responsável pelo registro.');
    }
    eventType = 'VEICULO_ENTREGUE';
    description = `Veículo retirado por ${recipient} (${deliveryRole === 'PROPRIETARIO' ? 'proprietário' : 'representante'}). Entrega conferida e registrada por ${operator}.`;
  }

  const token = order.publicToken;
  try {
    const batch = writeBatch(db);
    batch.update(doc(db, 'consultas', token), {
      status: nextStatus,
      updatedAt: serverTimestamp(),
    });
    batch.update(doc(db, 'serviceOrders', order.id), {
      status: nextStatus,
      updatedAt: serverTimestamp(),
    });
    const eventId = generateDocId('evt');
    batch.set(doc(db, 'consultas', token, 'timeline', eventId), {
      type: eventType,
      versionNumber: consulta.currentVersion,
      actorRole: 'OFICINA',
      description: description.slice(0, 300),
      createdAt: serverTimestamp(),
    });

    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `consultas/${token}`);
  }
}

export async function recordDeliveryCorrection(
  order: ServiceOrder,
  consulta: PublicConsulta,
  operatorName: string,
  reason: string,
  reopen: boolean
): Promise<void> {
  if (consulta.status !== 'ENTREGUE') {
    throw new Error('A retificação só se aplica a uma entrega já registrada.');
  }
  const cleanReason = reason.trim().slice(0, 180);
  if (cleanReason.length < 5) {
    throw new Error('Descreva a correção com pelo menos 5 caracteres.');
  }
  const operator = operatorName.trim().slice(0, 70);
  const eventId = generateDocId('evt');
  try {
    const batch = writeBatch(db);
    if (reopen) {
      batch.update(doc(db, 'consultas', order.publicToken), {
        status: 'PRONTO_ENTREGA', updatedAt: serverTimestamp(),
      });
      batch.update(doc(db, 'serviceOrders', order.id), {
        status: 'PRONTO_ENTREGA', updatedAt: serverTimestamp(),
      });
    }
    batch.set(doc(db, 'consultas', order.publicToken, 'timeline', eventId), {
      type: 'ENTREGA_RETIFICADA',
      versionNumber: consulta.currentVersion,
      actorRole: 'OFICINA',
      description: `Retificação por ${operator}: ${reopen ? 'entrega desfeita, veículo voltou a Pronto para entrega. ' : ''}${cleanReason}`.slice(0, 300),
      createdAt: serverTimestamp(),
    });
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `consultas/${order.publicToken}/timeline/${eventId}`);
  }
}

export async function submitClientDecision(params: {
  token: string;
  currentVersion: number;
  decision: DecisionValue;
  reason: string;
}): Promise<void> {
  const { token, currentVersion, decision, reason } = params;
  if (!VALIDATION_LIMITS.TOKEN_REGEX.test(token)) {
    throw new Error('Link de consulta inválido.');
  }

  const cleanReason =
    decision === 'RECUSADO' ? reason.trim().slice(0, VALIDATION_LIMITS.REASON_MAX) : '';
  const versionKey = String(currentVersion);
  const versionSnap = await getDoc(doc(db, 'consultas', token, 'versions', versionKey));
  if (!versionSnap.exists() || isExpired(versionSnap.data().createdAt)) {
    throw new Error('Esta proposta venceu. Peça à oficina uma nova versão do orçamento.');
  }
  const eventType: TimelineEventType =
    decision === 'APROVADO' ? 'CLIENTE_APROVOU' : 'CLIENTE_RECUSOU';
  const timelineDescription =
    decision === 'APROVADO'
      ? `Cliente aprovou o orçamento v${currentVersion}.`
      : `Cliente recusou o orçamento v${currentVersion}${
          cleanReason ? `: ${cleanReason}` : '.'
        }`;

  try {
    const batch = writeBatch(db);
    batch.update(doc(db, 'consultas', token), {
      status: decision,
      decidedVersion: currentVersion,
      decisionReason: cleanReason,
      decidedAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    batch.set(doc(db, 'consultas', token, 'decisions', versionKey), {
      versionNumber: currentVersion,
      decision,
      reason: cleanReason,
      createdAt: serverTimestamp(),
    });
    const eventId = generateDocId('evt');
    batch.set(doc(db, 'consultas', token, 'timeline', eventId), {
      type: eventType,
      versionNumber: currentVersion,
      actorRole: 'CLIENTE',
      description: timelineDescription.slice(0, 300),
      createdAt: serverTimestamp(),
    });

    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `consultas/${token}/decisions/${versionKey}`);
  }
}

export function subscribePublicConsulta(
  token: string,
  callbacks: {
    onConsulta: (consulta: PublicConsulta | null) => void;
    onVersions: (versions: BudgetVersion[]) => void;
    onDecisions: (decisions: Record<number, VersionDecision>) => void;
    onTimeline: (events: TimelineEvent[]) => void;
    onMissingOrInvalid?: () => void;
    /** O servidor não respondeu: nada se sabe sobre o link. */
    onUnavailable?: () => void;
  }
): () => void {
  if (!VALIDATION_LIMITS.TOKEN_REGEX.test(token)) {
    callbacks.onConsulta(null);
    callbacks.onMissingOrInvalid?.();
    return () => {};
  }

  let unsubVersions: Unsubscribe | null = null;
  let unsubDecisions: Unsubscribe | null = null;
  let unsubTimeline: Unsubscribe | null = null;

  const detachSubcollections = () => {
    if (unsubVersions) {
      unsubVersions();
      unsubVersions = null;
    }
    if (unsubDecisions) {
      unsubDecisions();
      unsubDecisions = null;
    }
    if (unsubTimeline) {
      unsubTimeline();
      unsubTimeline = null;
    }
  };

  const attachSubcollections = () => {
    if (unsubVersions) return;

    unsubVersions = onSnapshot(
      collection(db, 'consultas', token, 'versions'),
      (snap) => {
        const list = snap.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<BudgetVersion, 'id'>),
        }));
        list.sort((a, b) => b.versionNumber - a.versionNumber);
        callbacks.onVersions(list);
      },
      (error) => handleFirestoreError(error, OperationType.LIST, `consultas/${token}/versions`)
    );

    unsubDecisions = onSnapshot(
      collection(db, 'consultas', token, 'decisions'),
      (snap) => {
        const map: Record<number, VersionDecision> = {};
        for (const d of snap.docs) {
          const data = d.data() as Omit<VersionDecision, 'id'>;
          map[data.versionNumber] = { id: d.id, ...data };
        }
        callbacks.onDecisions(map);
      },
      (error) => handleFirestoreError(error, OperationType.LIST, `consultas/${token}/decisions`)
    );

    unsubTimeline = onSnapshot(
      collection(db, 'consultas', token, 'timeline'),
      (snap) => {
        const list = snap.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<TimelineEvent, 'id'>),
        }));
        list.sort((a, b) => toMillis(b.createdAt) - toMillis(a.createdAt));
        callbacks.onTimeline(list);
      },
      (error) => handleFirestoreError(error, OperationType.LIST, `consultas/${token}/timeline`)
    );
  };

  const unsubConsulta = onSnapshot(
    doc(db, 'consultas', token),
    // Sem rede o SDK responde "não existe" pelo cache vazio; os metadados avisam quando o servidor confirmar.
    { includeMetadataChanges: true },
    (snap) => {
      if (!snap.exists()) {
        if (snap.metadata.fromCache) {
          callbacks.onUnavailable?.();
          return;
        }
        detachSubcollections();
        callbacks.onConsulta(null);
        callbacks.onMissingOrInvalid?.();
        return;
      }
      callbacks.onConsulta({
        token: snap.id,
        ...(snap.data() as Omit<PublicConsulta, 'token'>),
      });
      attachSubcollections();
    },
    (error) => {
      detachSubcollections();
      // Só a recusa das regras (link revogado) fala sobre o link; o resto é falha de carregamento.
      if (error.code === 'permission-denied') {
        callbacks.onConsulta(null);
        callbacks.onMissingOrInvalid?.();
        return;
      }
      console.error(registroDeErro(error, OperationType.GET, `consultas/${token}`));
      callbacks.onUnavailable?.();
    }
  );

  return () => {
    unsubConsulta();
    detachSubcollections();
  };
}

export async function fetchVersionItems(
  token: string,
  versionNumber: number
): Promise<BudgetVersionItem[]> {
  const path = `consultas/${token}/versions/${versionNumber}/items`;
  try {
    const snap = await getDocs(collection(db, 'consultas', token, 'versions', String(versionNumber), 'items'));
    // Toda versão tem itens: vazio vindo do cache é falta de rede, não orçamento vazio.
    if (snap.metadata.fromCache && snap.empty) {
      throw Object.assign(new Error('sem resposta do servidor'), { code: 'unavailable' });
    }
    const items = snap.docs.map((d) => ({
      id: d.id,
      ...(d.data() as Omit<BudgetVersionItem, 'id'>),
    }));
    items.sort((a, b) => a.sortOrder - b.sortOrder);
    return items;
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

/** Encerra a espera entre tentativas do SDK e reconecta na hora. */
export async function reconnect(): Promise<void> {
  await disableNetwork(db);
  await enableNetwork(db);
}

/** Somente leitura: diz se o serviço já começou, para distinguir um aditivo de uma nova proposta. */
export async function houveExecucao(token: string): Promise<boolean> {
  const eventos = await getDocs(
    query(collection(db, 'consultas', token, 'timeline'), where('type', '==', 'EXECUCAO_INICIADA'))
  );
  return !eventos.empty;
}
