import {
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  type Unsubscribe,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import {
  computeItemTotalCents,
  generateDocId,
  VALIDATION_LIMITS,
  type DraftBudgetItem,
  type ItemKind,
} from '../types/workshop';

export interface DraftItemInput {
  kind: ItemKind;
  description: string;
  quantity: number;
  unitPriceCents: number;
}

export function subscribeDraftItems(
  orderId: string,
  uid: string,
  onData: (items: DraftBudgetItem[]) => void
): Unsubscribe {
  const path = `serviceOrders/${orderId}/draftItems`;
  const q = query(collection(db, 'serviceOrders', orderId, 'draftItems'), where('ownerUid', '==', uid));
  return onSnapshot(
    q,
    (snapshot) => {
      const items = snapshot.docs.map((d) => ({
        id: d.id,
        ...(d.data() as Omit<DraftBudgetItem, 'id'>),
      }));
      items.sort((a, b) => a.sortOrder - b.sortOrder);
      onData(items);
    },
    (error) => handleFirestoreError(error, OperationType.LIST, path)
  );
}

export async function addDraftItem(
  orderId: string,
  uid: string,
  item: DraftItemInput,
  sortOrder: number
): Promise<void> {
  const desc = item.description.trim().slice(0, VALIDATION_LIMITS.ITEM_DESC_MAX);
  if (!desc) {
    throw new Error('Informe a descrição da peça ou serviço.');
  }
  const qty = Math.max(0.1, Math.min(1000, Number(item.quantity) || 1));
  const unitPriceCents = Math.max(0, Math.min(100000000, Math.round(item.unitPriceCents)));
  const totalCents = computeItemTotalCents(qty, unitPriceCents);
  const safeSortOrder = Math.max(0, Math.min(50, Math.round(sortOrder)));

  const itemId = generateDocId('itm');
  const path = `serviceOrders/${orderId}/draftItems/${itemId}`;
  try {
    await setDoc(doc(db, 'serviceOrders', orderId, 'draftItems', itemId), {
      ownerUid: uid,
      kind: item.kind,
      description: desc,
      quantity: qty,
      unitPriceCents,
      totalCents,
      sortOrder: safeSortOrder,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateDraftItem(
  orderId: string,
  itemId: string,
  item: DraftItemInput,
  sortOrder: number
): Promise<void> {
  const desc = item.description.trim().slice(0, VALIDATION_LIMITS.ITEM_DESC_MAX);
  if (!desc) {
    throw new Error('Informe a descrição da peça ou serviço.');
  }
  const qty = Math.max(0.1, Math.min(1000, Number(item.quantity) || 1));
  const unitPriceCents = Math.max(0, Math.min(100000000, Math.round(item.unitPriceCents)));
  const totalCents = computeItemTotalCents(qty, unitPriceCents);

  const path = `serviceOrders/${orderId}/draftItems/${itemId}`;
  try {
    await updateDoc(doc(db, 'serviceOrders', orderId, 'draftItems', itemId), {
      kind: item.kind,
      description: desc,
      quantity: qty,
      unitPriceCents,
      totalCents,
      sortOrder: Math.max(0, Math.min(50, Math.round(sortOrder))),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function removeDraftItem(orderId: string, itemId: string): Promise<void> {
  const path = `serviceOrders/${orderId}/draftItems/${itemId}`;
  try {
    await deleteDoc(doc(db, 'serviceOrders', orderId, 'draftItems', itemId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}
