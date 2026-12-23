import { doc, serverTimestamp, writeBatch } from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import {
  generateDocId,
  type PublicConsulta,
  type ServiceOrder,
  type TimelineEventType,
} from '../types/workshop';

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
