# Oficina em Dia

MVP web em português do Brasil para pequenas oficinas mecânicas independentes de Salvador unirem orçamento, aprovação do cliente e acompanhamento do serviço em um único link individual.

## Arquitetura e Stack
- **Frontend:** React 19 + TypeScript + Vite + Tailwind CSS v4
- **Autenticação:** Firebase Authentication (Login com Google para a oficina; acesso do cliente sem login por token)
- **Persistência:** Cloud Firestore (coleções isoladas por oficina + consulta pública token-gated)
- **Regras de Segurança:** `firestore.rules` (validado com `@firebase/eslint-plugin-security-rules`)
- **Banco:** instância nomeada do Firestore configurada em `firebase-applet-config.json` e `firebase.json`.

## Estrutura de Coleções Firestore
- `/workshops/{uid}`: perfil privado da oficina (nome e bairro).
- `/serviceOrders/{orderId}`: ficha privada do atendimento (contém `clientContact`, restrito ao `ownerUid`) e subcoleção `draftItems`.
- `/consultas/{token}`: espelho público acessível apenas via `get` com token longo não adivinhável (24–64 caracteres), sem expor contatos privados (`clientContact`).
  - `/versions/{versionId}` e `/items/{itemId}`: versões imutáveis publicadas (`v1`, `v2`, ...).
  - `/decisions/{versionId}`: decisão única e imutável vinculada exatamente à versão vigente.
  - `/timeline/{eventId}`: histórico cronológico append-only com `serverTimestamp()`.

Cada versão vale sete dias. O mesmo link mostra a versão atual e o histórico; a decisão sobre uma versão anterior ou vencida é bloqueada também no Firestore. Recusa, vencimento ou serviço adicional durante a execução permitem publicar nova versão, que exige aprovação própria. A oficina pode revogar definitivamente o link; para compartilhar outra proposta após revogação, cria um novo atendimento.

## Como testar (5 passos)
1. **Criar orçamento (v1):** Acesse a aplicação, faça login com Google, clique em **Novo atendimento** (ou **Gerar exemplo fictício**), informe relato/diagnóstico e adicione linhas de peças e serviços. Clique em **Publicar orçamento v1**.
2. **Abrir link do cliente em outro navegador:** Copie o link gerado (`/consulta/<token>`) e abra em uma aba anônima ou em outro dispositivo/celular (sem login).
3. **Recusar v1:** Na visão do cliente, clique em **RECUSAR v1**, informe um motivo opcional e confirme. Verifique que um segundo voto na mesma versão fica bloqueado.
4. **Criar v2 e aprovar:** No painel da oficina, ajuste os itens mantendo v1 e sua recusa preservadas e clique em **Publicar orçamento v2**. No link do cliente, veja a nova proposta `v2` e clique em **APROVAR v2** + confirmar.
5. **Registrar execução e entrega:** Na oficina, clique em **Iniciar execução do serviço** (bloqueado antes da aprovação), depois avance para **Pronto para entrega**. Informe o nome e o vínculo de quem retirou o veículo, confirme o operador e registre a entrega. Se marcou a entrega por engano, informe o motivo e volte a Pronto para entrega sem apagar o histórico. A linha do tempo continua visível no link do cliente.

Para verificar as exceções, tente decidir uma versão vencida ou antiga, publicar um aditivo durante a execução e revogar um link de teste. Use somente dados fictícios.

## Configuração manual caso porte para outro projeto Firebase
- As credenciais do projeto atual estão em `firebase-applet-config.json` e as regras já foram implantadas neste ambiente.
- Caso use um novo projeto Firebase próprio:
  1. Ative o provedor **Google** em *Firebase Authentication > Sign-in method*.
  2. Adicione seu domínio em *Authentication > Settings > Authorized domains*.
  3. Implante o conteúdo de `firestore.rules` no seu banco Firestore.

## Compilação e publicação
- O ZIP exportado do AI Studio usa `bun.lock`, atualizado com a dependência de teste. Para reproduzir no Bun, instale as dependências e execute `bun run build`, `bun run lint` e `bun run test`. Neste computador, a compilação também foi validada com npm e `--legacy-peer-deps`.
- Execute `npm run test:rules` dentro do emulador Firestore. O comando completo está em `docs/quality.md`.
- `firebase.json` publica `dist/` no Firebase Hosting, encaminha as rotas para `index.html` e aponta as regras para o banco Firestore nomeado já provisionado. `.firebaserc` seleciona o projeto correto.
- Depois de autenticar o Firebase CLI, execute `firebase deploy --only firestore:rules,hosting`. Confirme que o domínio consta nos domínios autorizados do Firebase Authentication e teste o painel e `/consulta/<token>` no endereço público.
- O projeto está no plano Spark. A publicação usa Hosting estático e não depende de Cloud Run ou de ativação de faturamento.
