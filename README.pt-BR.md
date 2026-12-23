# Oficina em Dia

[English](README.md)

Aplicação web para pequenas oficinas mecânicas independentes: um link privado por atendimento, onde o dono do carro lê o orçamento, aprova ou recusa e acompanha o serviço.

Nasceu como projeto acadêmico individual. O endereço publicado naquela época ainda mostra o visual antigo.

![A oficina publica o orçamento, o cliente aprova no celular e a vareta sobe](docs/screenshots/approval-flow.gif)

## A interface

Três objetos da oficina carregam a informação:

- **Vareta de óleo:** o andamento do serviço, do orçamento à entrega. Não desce quando um item a mais espera aprovação.
- **Placa:** como o carro é identificado, no padrão Mercosul ou no antigo.
- **Etiqueta de troca de óleo:** até quando o orçamento vale.

| Pátio: o que pede atenção primeiro | O que o dono do carro vê |
| --- | --- |
| ![Pátio com os atendimentos agrupados pela próxima ação](docs/screenshots/yard.png) | ![Consulta do cliente no celular](docs/screenshots/client-view.png) |
| ![Ficha com um único próximo passo](docs/screenshots/service-order.png) | ![Proposta vencida](docs/screenshots/client-view-expired.png) |

![Tela de entrada](docs/screenshots/entrance.png)

Nomes, carros e valores das capturas são fictícios.

## Arquitetura e stack

React 19, TypeScript, Vite, Tailwind CSS 4, Firebase Authentication e Cloud Firestore. O controle de acesso está em `firestore.rules`.

## Estrutura de Coleções Firestore
- `/workshops/{uid}`: perfil privado da oficina (nome e bairro).
- `/serviceOrders/{orderId}`: ficha privada do atendimento (contém `clientContact`, restrito ao `ownerUid`) e subcoleção `draftItems`.
- `/consultas/{token}`: espelho público acessível apenas via `get` com token longo não adivinhável (24–64 caracteres), sem expor contatos privados (`clientContact`).
  - `/versions/{versionId}` e `/items/{itemId}`: versões imutáveis publicadas (`v1`, `v2`, ...).
  - `/decisions/{versionId}`: decisão única e imutável vinculada exatamente à versão vigente.
  - `/timeline/{eventId}`: histórico cronológico append-only com `serverTimestamp()`.

Cada versão vale sete dias. O mesmo link mostra a versão atual e o histórico; a decisão sobre uma versão anterior ou vencida é bloqueada também no Firestore. Recusa, vencimento ou serviço adicional durante a execução permitem publicar nova versão, que exige aprovação própria. A oficina pode revogar definitivamente o link; para compartilhar outra proposta após revogação, cria um novo atendimento.

## Como testar (5 passos)
1. **Criar orçamento (v1):** Acesse a aplicação, faça login com Google, clique em **Novo atendimento** (ou **Gerar exemplo fictício**, no fim do Pátio), informe relato/diagnóstico e adicione linhas de peças e serviços. Clique em **Publicar orçamento v1**.
2. **Abrir link do cliente em outro navegador:** Copie o link gerado (`/consulta/<token>`) e abra em uma aba anônima ou em outro dispositivo/celular (sem login).
3. **Recusar v1:** Na visão do cliente, clique em **Recusar**, informe um motivo opcional e em **Confirmar recusa**. Verifique que um segundo voto na mesma versão fica bloqueado.
4. **Criar v2 e aprovar:** No painel da oficina, ajuste os itens mantendo v1 e sua recusa preservadas e clique em **Publicar orçamento v2**. No link do cliente, veja a nova proposta `v2` e clique em **Aprovar** e confirme.
5. **Registrar execução e entrega:** Na oficina, clique em **Iniciar execução do serviço** (bloqueado antes da aprovação), depois avance para **Pronto para entrega**. Informe o nome e o vínculo de quem retirou o veículo, confirme o operador e registre a entrega. Se marcou a entrega por engano, informe o motivo e volte a Pronto para entrega sem apagar o histórico. A linha do tempo continua visível no link do cliente.

Para verificar as exceções, tente decidir uma versão vencida ou antiga, publicar um aditivo durante a execução e revogar um link de teste. Use somente dados fictícios.

## Rodar localmente

Requer Node 22 ou superior e Java 21 (emuladores). Não precisa de projeto Firebase.

```bash
npm install
npm run dev:emulador   # emuladores + Vite em http://localhost:3000
npm run seed           # em outro terminal: atendimentos fictícios
```

Verificação: `npm run lint`, `npm test`, `npm exec -- eslint firestore.rules`, `npm run test:rules:emulador` e `npm run build`. Preparação do projeto real e publicação em `docs/setup.md`.
