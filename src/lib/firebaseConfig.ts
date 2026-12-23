export type Ambiente = Record<string, unknown>;

export interface OpcoesFirebase {
  apiKey: string;
  authDomain: string;
  projectId: string;
  appId: string;
  storageBucket?: string;
  messagingSenderId?: string;
}

export type ConfiguracaoFirebase =
  | { ok: true; emuladores: boolean; opcoes: OpcoesFirebase; bancoId: string }
  | { ok: false; faltando: string[] };

/** Portas declaradas em firebase.json. */
export const EMULADOR = { host: '127.0.0.1', auth: 9099, firestore: 8080 } as const;

const OBRIGATORIAS = [
  'VITE_FIREBASE_API_KEY',
  'VITE_FIREBASE_AUTH_DOMAIN',
  'VITE_FIREBASE_PROJECT_ID',
  'VITE_FIREBASE_APP_ID',
] as const;

export function lerConfiguracao(env: Ambiente): ConfiguracaoFirebase {
  const texto = (nome: string) => String(env[nome] ?? '').trim();

  // Com emulador, os valores são fixos: nenhuma variável local consegue apontar para um projeto real.
  if (texto('VITE_USE_EMULATORS') === 'true') {
    return {
      ok: true,
      emuladores: true,
      opcoes: {
        apiKey: 'chave-do-emulador',
        authDomain: 'demo-oficina.firebaseapp.com',
        projectId: 'demo-oficina',
        appId: 'demo-oficina',
      },
      bancoId: '(default)',
    };
  }

  const faltando = OBRIGATORIAS.filter((nome) => !texto(nome));
  if (faltando.length > 0) return { ok: false, faltando };

  return {
    ok: true,
    emuladores: false,
    opcoes: {
      apiKey: texto('VITE_FIREBASE_API_KEY'),
      authDomain: texto('VITE_FIREBASE_AUTH_DOMAIN'),
      projectId: texto('VITE_FIREBASE_PROJECT_ID'),
      appId: texto('VITE_FIREBASE_APP_ID'),
      storageBucket: texto('VITE_FIREBASE_STORAGE_BUCKET') || undefined,
      messagingSenderId: texto('VITE_FIREBASE_MESSAGING_SENDER_ID') || undefined,
    },
    bancoId: texto('VITE_FIREBASE_DATABASE_ID') || '(default)',
  };
}
