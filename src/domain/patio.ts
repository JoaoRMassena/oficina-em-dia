import type { OrderStatus } from '../types/workshop';

export type GrupoPatio = 'voce' | 'cliente' | 'servico' | 'pronto' | 'entregue';

export const GRUPOS: { id: GrupoPatio; titulo: string }[] = [
  { id: 'voce', titulo: 'Precisa de você' },
  { id: 'cliente', titulo: 'Com o cliente' },
  { id: 'servico', titulo: 'Em serviço' },
  { id: 'pronto', titulo: 'Pronto para retirar' },
  { id: 'entregue', titulo: 'Entregues' },
];

export function grupoDoPatio(status: OrderStatus, vencido: boolean): GrupoPatio {
  switch (status) {
    case 'RASCUNHO':
    case 'APROVADO':
    case 'RECUSADO':
      return 'voce';
    case 'AGUARDANDO_APROVACAO':
      return vencido ? 'voce' : 'cliente';
    case 'EM_EXECUCAO':
      return 'servico';
    case 'PRONTO_ENTREGA':
      return 'pronto';
    case 'ENTREGUE':
      return 'entregue';
  }
}

const ACOES: Record<OrderStatus, string> = {
  RASCUNHO: 'Terminar orçamento',
  AGUARDANDO_APROVACAO: 'Ver proposta',
  APROVADO: 'Iniciar serviço',
  RECUSADO: 'Revisar orçamento',
  EM_EXECUCAO: 'Marcar como pronto',
  PRONTO_ENTREGA: 'Registrar entrega',
  ENTREGUE: 'Ver ficha',
};

export function proximaAcao(status: OrderStatus, vencido: boolean): string {
  return status === 'AGUARDANDO_APROVACAO' && vencido ? 'Publicar nova versão' : ACOES[status];
}
