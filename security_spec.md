# Security Specification — Oficina em Dia

## 1. Data Invariants
1. **Isolamento por oficina (Multi-tenant)**: Todo `serviceOrder`, `draftItem`, `workshop` e listagem de `consultas` pertence a um único `ownerUid` autenticado com `email_verified == true`. Nenhum usuário autenticado pode ler, listar ou alterar atendimentos de outra oficina.
2. **Isolamento de PII**: Contatos privados do cliente (`clientContact`) existem exclusivamente em `/serviceOrders/{orderId}`. Nunca são copiados para `/consultas/{token}`.
3. **Token público não adivinhável**: Acesso público a `/consultas/{token}` só ocorre via `get` (leitura pontual) com token de 24 a 64 caracteres alfanuméricos (`^[a-zA-Z0-9_-]{24,64}$`). `allow list` em `/consultas` é estritamente bloqueado para usuários não autenticados ou não proprietários.
4. **Imutabilidade de versões publicadas**: Documentos em `/consultas/{token}/versions/{versionId}` e seus itens não podem ser editados ou excluídos após publicação. Revisões após recusa, vencimento ou serviço adicional exigem nova versão.
5. **Vinculação exata da decisão à versão vigente**: Uma decisão pública só pode ocorrer quando `status == 'AGUARDANDO_APROVACAO'`, antes de sete dias da publicação da versão, e grava atomicamente `decidedVersion == currentVersion` e `/consultas/{token}/decisions/{versionId}` (criação única). Versões anteriores nunca podem ser aprovadas ou votadas duas vezes.
6. **Bloqueio de execução sem aprovação vigente**: A oficina só pode transicionar `status` para `EM_EXECUCAO` quando `existing().status == 'APROVADO'` e `decidedVersion == currentVersion` e o documento `/decisions/{currentVersion}` confirmar `decision == 'APROVADO'`.
7. **Fluxo e retificação da entrega**: `EM_EXECUCAO -> PRONTO_ENTREGA -> ENTREGUE`. O orçamento publicado e os eventos anteriores ficam imutáveis. Uma entrega marcada por engano pode voltar a `PRONTO_ENTREGA` pela oficina com novo evento de retificação; a versão anterior do orçamento permanece imutável.
8. **Integridade de valores**: O cliente não pode alterar valores (`currentTotalCents`), diagnóstico, veículo, itens ou status operacionais.
9. **Revogação do link**: Só o proprietário autenticado pode marcar `revokedAt`; visitante deixa de ler a consulta e suas subcoleções. A revogação não apaga os registros privados da oficina.

## 2. "Dirty Dozen" Adversarial Payloads (Devem retornar PERMISSION_DENIED)
1. **Listagem anônima de consultas**: `list /consultas` sem autenticação -> `PERMISSION_DENIED`.
2. **Token curto/adivinhável**: `get /consultas/12345` -> `PERMISSION_DENIED`.
3. **Leitura de atendimento privado por outro mecânico**: `get /serviceOrders/{orderId}` com `auth.uid != ownerUid` -> `PERMISSION_DENIED`.
4. **Criação com `ownerUid` falsificado (Identity Spoofing)**: `create /serviceOrders/{id}` com `ownerUid: "outro_uid"` -> `PERMISSION_DENIED`.
5. **Shadow Update / Ghost Field**: `update /consultas/{token}` pelo cliente adicionando campo extra `isAdmin: true` -> `PERMISSION_DENIED`.
6. **Adulteração de valor pelo cliente**: `update /consultas/{token}` pelo cliente tentando alterar `currentTotalCents: 100` -> `PERMISSION_DENIED`.
7. **Adulteração de status operacional pelo cliente**: `update /consultas/{token}` pelo cliente definindo `status: "EM_EXECUCAO"` -> `PERMISSION_DENIED`.
8. **Segunda decisão na mesma versão**: `update /consultas/{token}` pelo cliente quando `status == "RECUSADO"` ou `create /consultas/{token}/decisions/1` duplicado -> `PERMISSION_DENIED`.
9. **Aprovação de versão anterior**: `create /consultas/{token}/decisions/1` quando `currentVersion == 2` -> `PERMISSION_DENIED`.
10. **Execução sem aprovação vigente (State Shortcutting)**: `update /consultas/{token}` pela oficina pulando de `AGUARDANDO_APROVACAO` ou `RECUSADO` para `EM_EXECUCAO` -> `PERMISSION_DENIED`.
11. **Edição retroativa de versão publicada**: `update /consultas/{token}/versions/1` pela oficina -> `PERMISSION_DENIED`.
12. **Escrita indevida após entrega**: Alterar orçamento ou etapa arbitrariamente quando `status == "ENTREGUE"` -> `PERMISSION_DENIED`. São exceções autorizadas a revogação do link, a retificação justificada e o retorno controlado a `PRONTO_ENTREGA`.
