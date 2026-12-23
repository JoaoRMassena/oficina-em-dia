import { doc, getDoc, serverTimestamp, updateDoc, writeBatch } from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import { canPublishNextVersion, isExpired } from '../domain/proposalPolicy';
import {
  formatCurrencyBRL,
  generateDocId,
  VALIDATION_LIMITS,
  type DraftBudgetItem,
  type PublicConsulta,
  type ServiceOrder,
} from '../types/workshop';

export async function publishBudgetVersion(params: {
  order: ServiceOrder;
  consulta: PublicConsulta | null;
  items: DraftBudgetItem[];
  notes: string;
  diagnosis: string;
  workshopName: string;
}): Promise<number> {
  const { order, consulta, items, notes, diagnosis, workshopName } = params;
  if (consulta?.revokedAt) {
    throw new Error('O link deste atendimento foi revogado. Abra um novo atendimento para compartilhar outra proposta.');
  }

  if (items.length === 0) {
    throw new Error('Adicione ao menos 1 peça ou serviço antes de publicar o orçamento.');
  }
  if (items.length > VALIDATION_LIMITS.MAX_ITEMS_PER_VERSION) {
    throw new Error(`Limite máximo de ${VALIDATION_LIMITS.MAX_ITEMS_PER_VERSION} linhas por versão.`);
  }
  let expired = false;
  if (consulta?.status === 'AGUARDANDO_APROVACAO') {
    const currentVersion = await getDoc(doc(
      db, 'consultas', order.publicToken, 'versions', String(consulta.currentVersion)
    ));
    expired = currentVersion.exists() && isExpired(currentVersion.data().createdAt);
  }
  if (consulta && !canPublishNextVersion(consulta.status, expired)) {
    throw new Error('Uma nova versão exige recusa, vencimento ou serviço adicional durante a execução.');
  }

  const nextVersion = consulta ? consulta.currentVersion + 1 : 1;
  const cleanWorkshop = workshopName.trim().slice(0, VALIDATION_LIMITS.WORKSHOP_NAME_MAX) || order.workshopName;
  const cleanDiagnosis = diagnosis.trim().slice(0, VALIDATION_LIMITS.DIAGNOSIS_MAX);
  const cleanNotes = notes.trim().slice(0, VALIDATION_LIMITS.NOTES_MAX);
  const totalCents = items.reduce((sum, item) => sum + item.totalCents, 0);

  const token = order.publicToken;
  const versionKey = String(nextVersion);

  try {
    const batch = writeBatch(db);
    const consultaRef = doc(db, 'consultas', token);

    if (!consulta) {
      batch.set(consultaRef, {
        orderId: order.id,
        ownerUid: order.ownerUid,
        workshopName: cleanWorkshop,
        clientName: order.clientName,
        vehicleModel: order.vehicleModel,
        vehiclePlate: order.vehiclePlate,
        vehicleYear: order.vehicleYear,
        diagnosis: cleanDiagnosis,
        status: 'AGUARDANDO_APROVACAO',
        currentVersion: 1,
        currentTotalCents: totalCents,
        decidedVersion: 0,
        decisionReason: '',
        decidedAt: null,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      batch.update(consultaRef, {
        workshopName: cleanWorkshop,
        diagnosis: cleanDiagnosis,
        status: 'AGUARDANDO_APROVACAO',
        currentVersion: nextVersion,
        currentTotalCents: totalCents,
        decidedVersion: 0,
        decisionReason: '',
        decidedAt: null,
        updatedAt: serverTimestamp(),
      });
    }

    const versionRef = doc(db, 'consultas', token, 'versions', versionKey);
    batch.set(versionRef, {
      versionNumber: nextVersion,
      ownerUid: order.ownerUid,
      notes: cleanNotes,
      totalCents,
      itemCount: items.length,
      createdAt: serverTimestamp(),
    });

    items.forEach((item, index) => {
      const vItemId = generateDocId('vitm');
      const vItemRef = doc(db, 'consultas', token, 'versions', versionKey, 'items', vItemId);
      batch.set(vItemRef, {
        versionNumber: nextVersion,
        ownerUid: order.ownerUid,
        kind: item.kind,
        description: item.description.trim().slice(0, VALIDATION_LIMITS.ITEM_DESC_MAX),
        quantity: item.quantity,
        unitPriceCents: item.unitPriceCents,
        totalCents: item.totalCents,
        sortOrder: index,
      });
    });

    if (!consulta) {
      const createdEventId = generateDocId('evt');
      batch.set(doc(db, 'consultas', token, 'timeline', createdEventId), {
        type: 'ATENDIMENTO_CRIADO',
        versionNumber: 0,
        actorRole: 'OFICINA',
        description: `Atendimento registrado para ${order.vehicleModel} (${order.vehiclePlate}).`.slice(0, 300),
        createdAt: serverTimestamp(),
      });
    }

    const pubEventId = generateDocId('evt');
    batch.set(doc(db, 'consultas', token, 'timeline', pubEventId), {
      type: 'ORCAMENTO_PUBLICADO',
      versionNumber: nextVersion,
      actorRole: 'OFICINA',
      description: (
        nextVersion === 1
          ? `Orçamento v1 publicado para aprovação (${formatCurrencyBRL(totalCents)}).`
          : `Nova versão v${nextVersion} publicada para nova autorização (${formatCurrencyBRL(totalCents)}).`
      ).slice(0, 300),
      createdAt: serverTimestamp(),
    });

    batch.update(doc(db, 'serviceOrders', order.id), {
      workshopName: cleanWorkshop,
      diagnosis: cleanDiagnosis,
      status: 'AGUARDANDO_APROVACAO',
      currentVersion: nextVersion,
      updatedAt: serverTimestamp(),
    });

    await batch.commit();
    return nextVersion;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `consultas/${token}/versions/${versionKey}`);
  }
}

export async function revokePublicLink(consulta: PublicConsulta): Promise<void> {
  if (consulta.revokedAt) return;
  try {
    await updateDoc(doc(db, 'consultas', consulta.token), {
      revokedAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `consultas/${consulta.token}`);
  }
}
