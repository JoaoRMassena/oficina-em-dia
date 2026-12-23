import {
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  query,
  serverTimestamp,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import {
  computeItemTotalCents,
  generateDocId,
  generateSecureToken,
  normalizePlate,
  VALIDATION_LIMITS,
  type PublicConsulta,
  type ServiceOrder,
} from '../types/workshop';
import { toMillis } from './comum';
import type { DraftItemInput } from './rascunho';

export interface CreateOrderInput {
  clientName: string;
  clientContact: string;
  vehicleModel: string;
  vehiclePlate: string;
  vehicleYear: number;
  reportedIssue: string;
  diagnosis: string;
}

export function subscribeWorkshopOrders(
  uid: string,
  onOrders: (orders: ServiceOrder[]) => void,
  onConsultas: (consultas: Record<string, PublicConsulta>) => void
): () => void {
  const ordersQuery = query(collection(db, 'serviceOrders'), where('ownerUid', '==', uid));
  const consultasQuery = query(collection(db, 'consultas'), where('ownerUid', '==', uid));

  const unsubOrders = onSnapshot(
    ordersQuery,
    (snapshot) => {
      const list = snapshot.docs.map((d) => ({
        id: d.id,
        ...(d.data() as Omit<ServiceOrder, 'id'>),
      }));
      list.sort((a, b) => toMillis(b.updatedAt) - toMillis(a.updatedAt));
      onOrders(list);
    },
    (error) => handleFirestoreError(error, OperationType.LIST, 'serviceOrders')
  );

  const unsubConsultas = onSnapshot(
    consultasQuery,
    (snapshot) => {
      const map: Record<string, PublicConsulta> = {};
      for (const d of snapshot.docs) {
        map[d.id] = {
          token: d.id,
          ...(d.data() as Omit<PublicConsulta, 'token'>),
        };
      }
      onConsultas(map);
    },
    (error) => handleFirestoreError(error, OperationType.LIST, 'consultas')
  );

  return () => {
    unsubOrders();
    unsubConsultas();
  };
}

export async function createServiceOrder(
  uid: string,
  workshopName: string,
  input: CreateOrderInput,
  initialItems?: DraftItemInput[]
): Promise<string> {
  const orderId = generateDocId('ord');
  const publicToken = generateSecureToken(32);
  const plate = normalizePlate(input.vehiclePlate);

  if (!VALIDATION_LIMITS.VEHICLE_PLATE_REGEX.test(plate)) {
    throw new Error('Placa inválida. Informe entre 4 e 12 letras/números (ex: RCZ-4B19).');
  }

  const cleanWorkshop = workshopName.trim().slice(0, VALIDATION_LIMITS.WORKSHOP_NAME_MAX);
  const cleanClient = input.clientName.trim().slice(0, VALIDATION_LIMITS.CLIENT_NAME_MAX);
  const cleanContact = input.clientContact.trim().slice(0, VALIDATION_LIMITS.CLIENT_CONTACT_MAX);
  const cleanModel = input.vehicleModel.trim().slice(0, VALIDATION_LIMITS.VEHICLE_MODEL_MAX);
  const cleanIssue = input.reportedIssue.trim().slice(0, VALIDATION_LIMITS.REPORTED_ISSUE_MAX);
  const cleanDiagnosis = input.diagnosis.trim().slice(0, VALIDATION_LIMITS.DIAGNOSIS_MAX);
  const year = Math.min(
    VALIDATION_LIMITS.VEHICLE_YEAR_MAX,
    Math.max(VALIDATION_LIMITS.VEHICLE_YEAR_MIN, Math.round(input.vehicleYear))
  );

  if (cleanClient.length < VALIDATION_LIMITS.CLIENT_NAME_MIN) {
    throw new Error('Informe o nome do cliente.');
  }
  if (cleanContact.length < VALIDATION_LIMITS.CLIENT_CONTACT_MIN) {
    throw new Error('Informe o telefone ou WhatsApp do cliente.');
  }
  if (cleanModel.length < VALIDATION_LIMITS.VEHICLE_MODEL_MIN) {
    throw new Error('Informe o modelo do veículo.');
  }
  if (cleanIssue.length < VALIDATION_LIMITS.REPORTED_ISSUE_MIN) {
    throw new Error('Descreva o relato do cliente.');
  }

  const path = `serviceOrders/${orderId}`;
  try {
    const batch = writeBatch(db);
    const orderRef = doc(db, 'serviceOrders', orderId);
    batch.set(orderRef, {
      ownerUid: uid,
      workshopName: cleanWorkshop || 'Oficina em Dia - Salvador',
      clientName: cleanClient,
      clientContact: cleanContact,
      vehicleModel: cleanModel,
      vehiclePlate: plate,
      vehicleYear: year,
      reportedIssue: cleanIssue,
      diagnosis: cleanDiagnosis,
      publicToken,
      status: 'RASCUNHO',
      currentVersion: 0,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    if (initialItems && initialItems.length > 0) {
      initialItems.slice(0, VALIDATION_LIMITS.MAX_ITEMS_PER_VERSION).forEach((item, index) => {
        const itemId = generateDocId('itm');
        const itemRef = doc(db, 'serviceOrders', orderId, 'draftItems', itemId);
        const qty = Math.max(0.1, Math.min(1000, Number(item.quantity)));
        const unitPriceCents = Math.max(0, Math.min(100000000, Math.round(item.unitPriceCents)));
        batch.set(itemRef, {
          ownerUid: uid,
          kind: item.kind,
          description: item.description.trim().slice(0, VALIDATION_LIMITS.ITEM_DESC_MAX),
          quantity: qty,
          unitPriceCents,
          totalCents: computeItemTotalCents(qty, unitPriceCents),
          sortOrder: index,
          updatedAt: serverTimestamp(),
        });
      });
    }

    await batch.commit();
    return orderId;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateServiceOrderInfo(
  orderId: string,
  workshopName: string,
  input: CreateOrderInput
): Promise<void> {
  const plate = normalizePlate(input.vehiclePlate);
  if (!VALIDATION_LIMITS.VEHICLE_PLATE_REGEX.test(plate)) {
    throw new Error('Placa inválida. Informe entre 4 e 12 letras/números.');
  }
  const year = Math.min(
    VALIDATION_LIMITS.VEHICLE_YEAR_MAX,
    Math.max(VALIDATION_LIMITS.VEHICLE_YEAR_MIN, Math.round(input.vehicleYear))
  );

  const path = `serviceOrders/${orderId}`;
  try {
    await updateDoc(doc(db, 'serviceOrders', orderId), {
      workshopName: workshopName.trim().slice(0, VALIDATION_LIMITS.WORKSHOP_NAME_MAX),
      clientName: input.clientName.trim().slice(0, VALIDATION_LIMITS.CLIENT_NAME_MAX),
      clientContact: input.clientContact.trim().slice(0, VALIDATION_LIMITS.CLIENT_CONTACT_MAX),
      vehicleModel: input.vehicleModel.trim().slice(0, VALIDATION_LIMITS.VEHICLE_MODEL_MAX),
      vehiclePlate: plate,
      vehicleYear: year,
      reportedIssue: input.reportedIssue.trim().slice(0, VALIDATION_LIMITS.REPORTED_ISSUE_MAX),
      diagnosis: input.diagnosis.trim().slice(0, VALIDATION_LIMITS.DIAGNOSIS_MAX),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteDraftServiceOrder(orderId: string): Promise<void> {
  const path = `serviceOrders/${orderId}`;
  try {
    await deleteDoc(doc(db, 'serviceOrders', orderId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}
