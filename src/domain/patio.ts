import type { OrderStatus } from '../types/workshop';
import { etapaDaVareta, nivelDaVareta } from './progresso';
import { isExpired } from './proposalPolicy';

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

export type Sinal = 'neutro' | 'aprovado' | 'aguardando' | 'recusado';

export interface DadosDaLinha {
  status: OrderStatus;
  /** Data da proposta vigente; só importa enquanto aguarda aprovação. */
  publicadaEm: Date | null;
  revogado: boolean;
  /** O serviço já tinha começado quando a versão atual foi publicada (aditivo). */
  execucaoIniciada: boolean;
}

const LEGENDAS: Record<OrderStatus, [string, Sinal]> = {
  RASCUNHO: ['Rascunho, não enviado', 'neutro'],
  AGUARDANDO_APROVACAO: ['Aguardando o cliente', 'aguardando'],
  APROVADO: ['Aprovado pelo cliente', 'aprovado'],
  RECUSADO: ['Recusado pelo cliente', 'recusado'],
  EM_EXECUCAO: ['Em execução', 'neutro'],
  PRONTO_ENTREGA: ['Pronto para retirada', 'neutro'],
  ENTREGUE: ['Entregue', 'neutro'],
};

export function situarNoPatio({ status, publicadaEm, revogado, execucaoIniciada }: DadosDaLinha, agora: Date) {
  const aguardando = status === 'AGUARDANDO_APROVACAO';
  const vencido = aguardando && isExpired(publicadaEm, agora);
  let grupo = grupoDoPatio(status, vencido);
  let acao = proximaAcao(status, vencido);
  let [legenda, sinal] = LEGENDAS[status];

  if (execucaoIniciada && aguardando) legenda = 'Aditivo aguarda nova aprovação';
  if (execucaoIniciada && status === 'RECUSADO') legenda = 'Aditivo recusado';
  if (vencido) legenda = 'Proposta vencida';
  if (revogado) {
    legenda = 'Link revogado';
    sinal = 'neutro';
    if (aguardando || status === 'RECUSADO') {
      grupo = 'voce';
      acao = 'Ver ficha';
    }
  }

  return { grupo, acao, legenda, sinal, vencido, etapa: etapaDaVareta(status, execucaoIniciada), nivel: nivelDaVareta(status, execucaoIniciada) };
}
