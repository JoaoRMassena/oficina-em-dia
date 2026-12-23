# Identidade visual: plano de implementação

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** aplicar a nova identidade e reorganizar as telas sem mudar regras de negócio.
**Architecture:** componentes de domínio pequenos (`Vareta`, `Placa`, `Etiqueta`) sobre tokens Tailwind v4; lógica pura em `src/domain/`; `workshopService.ts` e `firestore.rules` preservados.
**Tech Stack:** React 19, TypeScript, Vite 8, Tailwind 4, Firebase (emulador em desenvolvimento), lucide-react.
**Spec:** `docs/superpowers/specs/2026-12-23-identidade-visual-design.md`

## Global Constraints
- Nunca conectar ao projeto Firebase real. Projeto do emulador: `demo-oficina`.
- `firestore.rules` e o comportamento de `workshopService.ts` não mudam. Defeito encontrado: relatar.
- Arquivos `.tsx`/`.ts` novos ou divididos com até 350 linhas.
- Cores, fontes e textos exatamente como na spec. Interface em português do Brasil.
- Sem dependência nova além de `@fontsource/barlow` e `@fontsource/barlow-condensed`.

## Review Focus
- Placa antiga `ABC-1234`, Mercosul `BRA2E19` ou `BRA-2E19`, e texto fora do padrão: mostrar sem quebrar.
- Proposta que vence com a página aberta: some a decisão e a etiqueta muda.
- Aditivo durante a execução: a vareta não recua, e a tela diz que falta nova aprovação.
- Nome, modelo e item no tamanho máximo permitido: quebram linha, não a tela.
- Clique duplo em aprovar, publicar ou avançar: uma única gravação.

### Task 1: Base limpa e emulador
**Files:** Modify `src/lib/firebase.ts`, `package.json`, `firebase.json`, `.env.example`, `.gitignore`, `vite.config.ts`, `index.html`; Create `scripts/seed-emulador.ts`
**Produces:** `npm run dev:emulador`, `npm run seed`.
- [ ] Configuração do Firebase por `VITE_FIREBASE_*`; `VITE_USE_EMULATORS=true` conecta Auth 9099 e Firestore 8080. Sem configuração, mostrar erro claro. Remover `testConnection`.
- [ ] Remover dependências sem uso (`@google/genai`, `express`, `dotenv`, `motion`, `autoprefixer`, tipos) depois de confirmar com busca; mover ferramentas para `devDependencies`; nome do pacote `oficina-em-dia`.
- [ ] Seed fictício com um atendimento em cada estado, um vencido e um com aditivo pendente, respeitando as regras.
- [ ] Rodar `lint`, `test`, `test:rules` e `build`; registrar o resultado inicial. Capturar as telas atuais como "antes". Commit.

### Task 2: Domínio e objetos
**Files:** Create `src/domain/progresso.ts`, `src/domain/placa.ts`, `src/domain/patio.ts`, `src/components/objetos/{Vareta,Placa,Etiqueta,Marca}.tsx`, `tests/{progresso,placa,patio}.test.ts`; Modify `src/index.css`
**Produces:**
- `etapaAtual(status: OrderStatus): 0 | 1 | 2 | 3 | 4` com RASCUNHO 0, AGUARDANDO_APROVACAO 1, RECUSADO 1, APROVADO 2, EM_EXECUCAO 2, PRONTO_ENTREGA 3, ENTREGUE 4.
- `lerPlaca(texto: string): { formato: 'mercosul' | 'antiga' | 'livre'; texto: string }`: `BRA-2E19` vira `BRA2E19` mercosul; `abc1234` vira `ABC-1234` antiga; o resto é livre.
- `grupoDoPatio(status: OrderStatus, vencido: boolean): 'voce' | 'cliente' | 'servico' | 'pronto' | 'entregue'`.
- [ ] Testes primeiro, com os valores acima (inclui aguardando vencido em `'voce'`); ver falhar; implementar; ver passar. Commit.
- [ ] Tokens no `@theme`, fontes locais, objetos e favicon SVG. Commit.

### Task 3: Entrada, cabeçalho e Pátio
**Files:** Modify `AuthGate.tsx`, `Header.tsx`, `OrderListDashboard.tsx`, `App.tsx`
- [ ] Implementar conforme a spec com os dados do seed. Capturas em 360, 768 e 1440. Commit.

### Task 4: Ficha
**Files:** Split `WorkshopOrderDetail.tsx` em `src/components/ficha/*`; Modify `NewOrderModal.tsx`, `WorkshopSettingsModal.tsx`
- [ ] Primeiro dividir sem mudar comportamento (commit), depois redesenhar (commit). Conferir cada ação no emulador: criar, editar, publicar, recusar, nova versão, aprovar, iniciar, aditivo, pronto, entregar, retificar, revogar, excluir rascunho.

### Task 5: Consulta do cliente e estados
**Files:** Split `ClientConsultaView.tsx` em `src/components/consulta/*`; Modify `ErrorBoundary.tsx`
- [ ] Mesma ordem: dividir, redesenhar. Conferir aprovar, recusar, vencido, revogado e link inválido. Commit.

### Task 6: Verificação e documentos
- [ ] Itens do Review Focus conferidos e, quando lógica pura, com teste. `lint`, `test`, `test:rules`, `build`.
- [ ] CI em `.github/workflows/ci.yml`. README em inglês e `README.pt-BR.md`, `docs/design.md` e `docs/setup.md` atualizados, capturas em `docs/screenshots/`. Commit.
