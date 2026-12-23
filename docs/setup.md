# Preparação e publicação

Requisitos: Node 22 ou superior, npm e, para os emuladores, Java 21. O `firebase-tools` roda via `npx` (versão 15; a 16 exige Java 25).

## Desenvolvimento local, sem projeto Firebase real

```bash
npm install
npm run dev:emulador   # emuladores de Auth (9099) e Firestore (8080) + Vite em http://localhost:3000
npm run seed           # em outro terminal: atendimentos fictícios
```

No popup de login do emulador, escolha `oficina@demo.test`. O popup precisa carregar um script de `apis.google.com`, portanto o login exige internet, mas os dados ficam nos emuladores (projeto `demo-oficina`). O seed apaga os dados do emulador antes de gravar.

`npm run dev:emulador` usa `.env.emulador`. Com `VITE_USE_EMULATORS=true`, o app ignora as variáveis `VITE_FIREBASE_*`.

## Projeto Firebase real

Copie `.env.example` para `.env.local` (não versionado) e preencha com os dados do app web. Sem essas variáveis o app mostra a tela "Falta configurar o Firebase". Isso vale também para `npm run build`: o pacote publicado só funciona se as variáveis estiverem presentes no momento da compilação.

### Banco de dados nomeado

Por padrão, app e `firebase.json` usam o banco `(default)`. Se o seu projeto usa um banco nomeado:

1. No `.env.local`, defina `VITE_FIREBASE_DATABASE_ID` com o id do banco.
2. Copie `firebase.json` para `firebase.local.json` (não versionado) e acrescente `"database": "<id-do-banco>"` dentro de `firestore`.
3. Publique com `firebase deploy --config firebase.local.json --only firestore:rules,hosting`.

Publicar com o `firebase.json` do repositório aplicaria as regras ao banco `(default)`, e não ao banco usado pelo app.

## Publicação

Depois de compilar e verificar, envie `dist/` ao Firebase Hosting, confira o domínio em Authentication > Authorized domains e teste o painel e `/consulta/<token>` no endereço público. O projeto permanece no plano Spark, sem faturamento. `.firebaserc` é local e não versionado.
