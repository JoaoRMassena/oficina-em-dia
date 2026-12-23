# Preparação e publicação

O projeto foi exportado do Google AI Studio com `bun.lock`, depois sincronizado com a dependência dos testes de regras. O procedimento alternativo validado neste computador é `npm install --legacy-peer-deps --no-package-lock`, seguido de `npm run build`, `npm run lint` e `npm test`. O conflito opcional de versões do `esbuild` exige `--legacy-peer-deps` no npm.

`firebase.json` envia `dist/` ao Firebase Hosting e associa as regras ao banco Firestore nomeado usado pelo aplicativo. `.firebaserc` seleciona o projeto Firebase já associado. Após conectar o Firebase CLI à conta proprietária, publique com `firebase deploy --only firestore:rules,hosting`. Confira o domínio em Firebase Authentication > Authorized domains e teste o aplicativo publicado antes de gerar o QR code do PDF final. O projeto permanece no plano Spark, sem ativar faturamento.
