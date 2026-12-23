# Oficina em Dia: nova identidade e interface

## Intenção
O MVP funciona, mas a interface é genérica: cartões brancos arredondados, cinza-azulado e azul-marinho. Queremos uma
identidade própria, bonita e ligada a oficina mecânica, para portfólio e para um possível produto.

Públicos: (1) quem toca a oficina, em computador ou celular, com pressa e mão suja; (2) o dono do carro, no celular,
decidindo se confia no orçamento.

## Fora de escopo
Novas regras de negócio, estoque, pagamento, WhatsApp, mudança de `firestore.rules`, deploy. O endereço publicado é o
da entrega acadêmica (QR code no PDF) e não pode ser alterado por este trabalho.

## Abordagens consideradas
1. Trocar só cores e fontes: barato, mas a estrutura genérica continua.
2. **Escolhida:** identidade nova e reorganização das telas em torno da próxima ação, com os mesmos dados e regras.
3. Reescrever em outra stack: custo alto, sem ganho para quem usa.

## Três cores (60/30/10)
| Papel | Nome | Hex | Por quê |
|---|---|---|---|
| 60% fundo | Chapa | `#E9EEEC` (superfície `#FBFCFB`, linha `#C9D3D0`) | Metal claro e limpo: transparência e organização |
| 30% estrutura e texto | Petróleo | `#0E3B40` (texto `#0B2A2E`, apoio `#4A6266`) | Verde-azulado escuro: confiança e competência, sem o azul de banco |
| 10% ação | Zarcão | `#CF4317` (decorativo `#E8501F`) | Cor do primer antiferrugem: energia e atenção. Só na ação principal e no nível da vareta |

Sinais funcionais, pequenos e sempre com texto ou ícone: aprovado `#1F7A4D`, aguardando `#8A5A00`, recusado `#A3182F`.
Não são cores de marca. Texto com contraste mínimo de 4,5:1.

## Tipografia
Família Barlow (desenho inspirado em placas de carro e sinalização viária), hospedada no projeto via `@fontsource`:
Barlow Condensed 600/700 em títulos, placas e números grandes; Barlow 400/500/600 no resto. Valores com algarismos
tabulares. Sem fonte monoespaçada e sem rótulos em caixa alta espaçada.

## Três objetos
- **Vareta** (assinatura): o andamento do serviço é uma vareta de óleo horizontal, com marcas para Orçamento,
  Aprovação, Execução, Pronto e Entregue, e o nível em zarcão até a etapa atual. Recusado mostra o nível parado em
  Aprovação e o texto "Recusado". Acessível: lista ordenada com `aria-current="step"`.
- **Placa**: a placa do veículo aparece como placa, no formato Mercosul (faixa superior petróleo) ou antigo (com hífen).
- **Etiqueta**: a validade do orçamento aparece como a etiqueta de troca de óleo colada no para-brisa: "Vale até 30/12"
  e quantos dias faltam. Vencida, muda o texto e perde a cor.

Marca: a etiqueta com a marca de nível da vareta, em SVG, legível a 16 px, e o nome em Barlow Condensed.
Cantos de 4 px, linhas em vez de sombras, sem gradiente, sem vidro, sem cartão dentro de cartão.

## Telas
- **Entrada**: parede de oficina pintada em duas alturas (chapa em cima, barrado petróleo embaixo), com uma ficha de
  exemplo viva (placa, vareta, etiqueta) e uma frase: "O orçamento, o sim do cliente e o andamento em um link só."
- **Pátio** (painel): responde "o que precisa de mim agora?". Grupos na ordem: Precisa de você (rascunho, aprovado,
  recusado, vencido), Com o cliente, Em serviço, Pronto para retirar, Entregues (recolhido). Cada linha: placa, carro,
  cliente, vareta curta, valor, próxima ação. Busca e filtro continuam. Vira cartão no celular. As quatro caixas de
  métrica saem; a contagem fica no título de cada grupo.
- **Ficha**: esquerda, carro, relato, diagnóstico e orçamento como ordem de serviço; direita, "Próximo passo" com uma
  única ação principal por estado, link do cliente e histórico. No celular, a ação principal fica fixa embaixo.
- **Consulta do cliente**: celular primeiro. Ordem: oficina e carro, valor total, etiqueta, o que será feito em linguagem
  simples, itens, aprovar ou recusar, andamento, versões anteriores. Aprovar e recusar têm o mesmo tamanho; recusar não é
  escondido.
- Vazio, carregando, erro, link inválido e link revogado desenhados com a mesma linguagem.

Movimento: o nível da vareta sobe uma vez ao abrir ou mudar de etapa (600 ms). Respeita `prefers-reduced-motion`.

## Aceite
Todas as ações atuais continuam existindo; testes atuais passam; nenhuma leitura ou gravação no Firebase real durante o
desenvolvimento; 360, 768 e 1440 px sem rolagem lateral; navegação por teclado com foco visível.
