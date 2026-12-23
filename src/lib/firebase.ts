import { initializeApp } from 'firebase/app';
import { connectAuthEmulator, getAuth, GoogleAuthProvider } from 'firebase/auth';
import { connectFirestoreEmulator, getFirestore } from 'firebase/firestore';
import { mensagemDeErro, registroDeErro } from '../domain/erros';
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

/** Registra o mínimo no console e lança uma mensagem que pode ir direto para a tela. */
export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  console.error(registroDeErro(error, operationType, path));
  const gravando = operationType !== OperationType.GET && operationType !== OperationType.LIST;
  throw new Error(mensagemDeErro(error, gravando));
}
