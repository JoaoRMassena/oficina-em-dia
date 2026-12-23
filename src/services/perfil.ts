import {
  doc,
  getDoc,
  onSnapshot,
  serverTimestamp,
  setDoc,
  updateDoc,
  type Unsubscribe,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import { VALIDATION_LIMITS, type WorkshopProfile } from '../types/workshop';

export function subscribeWorkshopProfile(
  uid: string,
  onData: (profile: WorkshopProfile | null) => void
): Unsubscribe {
  const path = `workshops/${uid}`;
  return onSnapshot(
    doc(db, 'workshops', uid),
    (snap) => {
      if (!snap.exists()) {
        onData(null);
        return;
      }
      onData(snap.data() as WorkshopProfile);
    },
    (error) => handleFirestoreError(error, OperationType.GET, path)
  );
}

export async function saveWorkshopProfile(
  uid: string,
  workshopName: string,
  neighborhood: string
): Promise<void> {
  const cleanName = workshopName.trim().slice(0, VALIDATION_LIMITS.WORKSHOP_NAME_MAX);
  const cleanNeighborhood = neighborhood.trim().slice(0, VALIDATION_LIMITS.NEIGHBORHOOD_MAX);
  if (cleanName.length < VALIDATION_LIMITS.WORKSHOP_NAME_MIN) {
    throw new Error('O nome da oficina precisa ter pelo menos 2 caracteres.');
  }

  const path = `workshops/${uid}`;
  try {
    const ref = doc(db, 'workshops', uid);
    const snap = await getDoc(ref);
    if (snap.exists()) {
      await updateDoc(ref, {
        workshopName: cleanName,
        neighborhood: cleanNeighborhood,
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(ref, {
        ownerUid: uid,
        workshopName: cleanName,
        neighborhood: cleanNeighborhood,
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}
