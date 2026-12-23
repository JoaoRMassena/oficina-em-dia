# Verificação

## Regressão da quantidade (01/12/2026)

Na inclusão e na edição de itens, conferir quantidades 1, 2, 0.6 e 1.1. O campo mantém mínimo 0.1, máximo 1000 e passo 0.1. A configuração anterior usava passo 0.5 a partir de 0.1 e rejeitava inteiros na validação nativa do navegador. Prova anterior no domínio publicado: 1 tinha `stepMismatch=true`, enquanto 0.6 e 1.1 eram válidos. Depois da correção, repetir esses valores e confirmar a inclusão de uma linha fictícia com quantidade 1. Não contornar a validação do formulário.

Resultado de 01/12: correção publicada somente no Hosting. No domínio público, 1, 2, 0.6 e 1.1 passaram pela validação nativa; 0 e 1001 continuaram bloqueados. Uma linha fictícia com quantidade 1 e unitário R$ 10 foi incluída e depois editada para quantidade 2, produzindo subtotal de R$ 20. A linha permanece no rascunho de teste, sem publicação de orçamento. `npm test`, `npm run lint` e `npm run build` passaram. Reprodução manual antes/depois usada como prova de regressão, sem dependência adicional de testes de navegador.

Execute `npm run build`, `npm run lint`, `npm test` e `npm exec -- eslint firestore.rules`. As regras são testadas no emulador com `npm run test:rules:emulador`. Em 24/11/2026, os oito testes de regras e os dois testes da política de prazo passaram.

No fluxo visual com dados fictícios, confira criação, publicação v1, recusa v1, publicação v2, aprovação v2, vencimento, aditivo após execução, entrega com identificação de quem retirou e retificação de entrega indevida. Confira que o painel exige login, a consulta funciona sem login e a rota direta `/consulta/<token>` abre no Hosting. O fluxo completo de aprovação e entrega com a nova confirmação visual e o retorno a Pronto para entrega foram percorridos no domínio público em 24/11.

Metas futuras: resposta inicial até 3 segundos em rede móvel estável, 99% de disponibilidade mensal, largura mínima de 360 px, cópia diária com recuperação até 48 horas e perda máxima de 24 horas. Essas metas não foram medidas ou implementadas integralmente no MVP acadêmico.

## Base antes do redesenho (23/12/2026)

Após a troca para npm e antes de mudar a interface: `npm run lint` sem erros; `npm test` 2/2; `npm run test:rules:emulador` 8/8; `npm run build` com um pacote JS de 901 kB (aviso de tamanho do Vite); `npm exec -- eslint firestore.rules` sem erros.

## Redesenho (23/12/2026, emulador)

- `npm test` cobre as regras de interface; `npm run test:rules:emulador` cobre as regras do Firestore. O CI (`.github/workflows/ci.yml`) roda lint, testes, regras e build.
- Conferidos com Edge headless contra o emulador: criar, editar, publicar, recusar, nova versão, aprovar, iniciar, aditivo, pronto, entregar, retificar, desfazer entrega, revogar, excluir rascunho e link inválido; clique duplo não duplica eventos; proposta vencendo com a página aberta; textos no limite máximo a 360 px; larguras 360, 768 e 1440 sem rolagem horizontal; foco visível por teclado.
- Não conferidos: login Google e Firebase reais, telefone físico, Firefox, Safari, leitor de tela e medição automática de contraste.

## Consulta sem conexão (23/12/2026, emulador)

- Antes da correção, um link válido aberto com o servidor fora mostrava "Este link não abre nenhum orçamento". `tests/consultaSemConexao.test.ts` (em `npm test`) e `tests/consultaPublica.emulador.test.ts` (em `npm run test:rules`) cobrem os dois casos e a volta da conexão.
- Conferidas no navegador, em largura de celular e de computador, as telas "Sem conexão" e "link inválido", e o "Tentar de novo" recuperando o orçamento. A queda foi simulada com o emulador desligado e com as requisições bloqueadas no navegador; não houve teste em telefone físico nem em rede móvel real.
