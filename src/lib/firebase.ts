import { initializeApp } from 'firebase/app';
import { connectAuthEmulator, getAuth, GoogleAuthProvider } from 'firebase/auth';
import { connectFirestoreEmulator, getFirestore } from 'firebase/firestore';
import { EMULADOR, lerConfiguracao, type Ambiente } from './firebaseConfig';

// Fora do Vite (scripts/seed-emulador.ts, via tsx) não existe import.meta.env.
const ambiente: Ambiente =
  import.meta.env ?? (globalThis as { process?: { env: Ambiente } }).process?.env ?? {};
const configuracao = lerConfiguracao(ambiente);
if (configuracao.ok === false) {
  throw new Error(`Configuração do Firebase incompleta: ${configuracao.faltando.join(', ')}`);
}

const app = initializeApp(configuracao.opcoes);
export const db = getFirestore(app, configuracao.bancoId);
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: 'select_account' });

if (configuracao.emuladores) {
  connectAuthEmulator(auth, `http://${EMULADOR.host}:${EMULADOR.auth}`, { disableWarnings: true });
  connectFirestoreEmulator(db, EMULADOR.host, EMULADOR.firestore);
}

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid ?? null,
      email: auth.currentUser?.email ?? null,
      emailVerified: auth.currentUser?.emailVerified ?? null,
      isAnonymous: auth.currentUser?.isAnonymous ?? null,
      tenantId: auth.currentUser?.tenantId ?? null,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error:', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}
