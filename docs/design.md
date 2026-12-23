# Design

Interface em português do Brasil. A spec é `superpowers/specs/2026-12-23-identidade-visual-design.md`; as capturas estão em `screenshots/`.

## Cores e tipografia

Tokens em `src/index.css`: chapa (fundo, cerca de 60%), petróleo (texto e estrutura, 30%) e zarcão (10%, só na ação principal e no nível da vareta). Aprovado, aguardando e recusado sempre aparecem com texto ou ícone. Barlow e Barlow Condensed locais, algarismos tabulares. Cantos de 4 px e linhas no lugar de sombras.

## Marca e objetos

- **Marca** (`objetos/Marca.tsx`, `public/favicon.svg`): a argola da vareta forma um O, com a haste curta marcada e o óleo na ponta.
- **Vareta:** Orçamento, Aprovação, Execução, Pronto, Entregue. O óleo para em cada marca; em execução vai até a metade entre Execução e Pronto e não desce com aditivo pendente (`domain/progresso.ts`). Abaixo de 480 px mostra só "Etapa N de 5: nome".
- **Placa:** Mercosul ou antiga com hífen; texto fora do padrão aparece como foi digitado.
- **Etiqueta:** "Vale até dd/mm" e dias restantes; vencida muda o texto e perde a cor.

## Telas

- **Pátio:** linhas agrupadas pela próxima ação. O exemplo fictício fica no fim da página ou no estado vazio.
- **Ficha:** carro, relato e orçamento como ordem de serviço; ao lado, um "Próximo passo" com uma ação principal, o link e o histórico. No celular e no tablet a ação principal fica fixa embaixo.
- **Consulta do cliente:** situação, carro, total, etiqueta, diagnóstico, itens, resposta, andamento e versões anteriores. Aprovar e Recusar têm o mesmo tamanho e só aparecem com os itens na tela.
- **Primeiro acesso:** conta sem perfil informa o nome da oficina antes de usar o app.

No Pátio, uma linha de aditivo é reconhecida pelo evento `EXECUCAO_INICIADA` na linha do tempo (leitura pontual, `houveExecucao`). A validade da proposta aguardando é contada a partir de `consulta.updatedAt`, que nesse estado é o instante da publicação.

Campos de quilometragem, combustível, checklist, CPF, endereço, previsão e responsável técnico do protótipo Stitch da entrega anterior continuam fora do escopo.
