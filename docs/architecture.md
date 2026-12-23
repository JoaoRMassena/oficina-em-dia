# Arquitetura

Frontend React 19, TypeScript, Vite e Tailwind CSS. Firebase Authentication autentica a conta responsável pela oficina pelo Google. Cloud Firestore persiste atendimentos privados, rascunhos e consultas públicas no banco `(default)` ou em um banco nomeado informado por variável de ambiente (ver `setup.md`). `src/services/` guarda as operações e assinaturas, um arquivo por responsabilidade (perfil, atendimentos, rascunho, publicação, execução, consulta pública), e `workshopService.ts` é a porta de entrada que as telas importam; `src/domain/proposalPolicy.ts` calcula o prazo de sete dias. `firestore.rules` protege a versão vigente, o prazo, a revogação e o isolamento por oficina. Firebase Hosting publica `dist/` e redireciona rotas como `/consulta/<token>` para a aplicação.

O link público é um token de 32 caracteres gerado com `crypto.getRandomValues`. O documento privado guarda o contato; a consulta pública contém nome, veículo, diagnóstico e valores. A revogação é definitiva para o atendimento e bloqueia leitura pública da consulta e do histórico. A retificação de uma entrega indevida atualiza os dois registros de status no mesmo lote e acrescenta um evento, preservando os anteriores. Não há papéis internos separados nem rotina própria de backup ou descarte automático.

Na consulta pública, "link inválido" só aparece quando o servidor responde: documento inexistente confirmado ou recusa das regras (revogação). Sem rede, o SDK do Firestore responde pelo cache vazio; a página mostra "Sem conexão" com um botão que reconecta e assina de novo, e uma lista de itens vazia vinda do cache é tratada como falha, nunca como orçamento sem itens.

## Organização da interface

- `src/components/ficha/`, `consulta/`, `patio/`, `entrada/`: partes de cada tela; o estado fica em hooks (`useFicha`, `useConsulta`).
- `src/components/objetos/`: marca, vareta, placa e etiqueta.
- `src/domain/`: regras puras com teste (progresso, placa, validade, pátio, orçamento, decisão, perfil, erros, trava de clique repetido).
- Erros do Firestore viram uma frase em português; o console registra apenas operação, coleção e código.
