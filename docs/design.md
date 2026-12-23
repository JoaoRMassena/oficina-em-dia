# Design

Interface em português do Brasil, com azul escuro, azul e branco. O painel reúne os atendimentos; a ficha permite editar e publicar o orçamento; a consulta pública mostra versão vigente, validade, itens, decisão e histórico. Proposta vencida deixa de oferecer aprovação ou recusa. A ficha da oficina permite revogar o link, registra destinatário e operador na entrega e oferece retificação com opção de voltar a Pronto para entrega. A sequência acompanha o protótipo Stitch da entrega anterior, mantendo o mesmo fluxo sem exigir identidade visual idêntica. Campos de quilometragem, combustível, checklist, CPF, endereço, previsão e responsável técnico nas figuras são apenas ilustrativos nesta versão.
# Interface de apresentação

Em 01/12/2026, a pedido do usuário, foram retirados os acessos “Como testar”, o modal de roteiro de validação e a explicação “Como funciona o fluxo no pátio” da tela de entrada. A tela pública mantém a apresentação da aplicação e o login da oficina. A navegação autenticada mantém Atendimentos e Minha oficina.


## Identidade nova (em andamento, 23/12/2026)

A spec é `docs/superpowers/specs/2026-12-23-identidade-visual-design.md`. Já aplicados: tokens de cor em `src/index.css`, Barlow local, a marca, os objetos `Vareta`, `Placa` e `Etiqueta` (`src/components/objetos/`), a entrada, o cabeçalho e o Pátio. A ficha, a consulta do cliente e as janelas ainda usam o layout anterior; os tokens `navy-*` existem só para elas e saem quando forem redesenhadas.

No Pátio, uma linha de aditivo é reconhecida pelo evento `EXECUCAO_INICIADA` na linha do tempo (leitura pontual, `houveExecucao`), e a vareta permanece em Execução. A validade da proposta aguardando é contada a partir de `consulta.updatedAt`, que nesse estado é o instante da publicação.
