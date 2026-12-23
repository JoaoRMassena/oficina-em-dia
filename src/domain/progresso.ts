import type { OrderStatus } from '../types/workshop';

export const ETAPAS = ['Orçamento', 'Aprovação', 'Execução', 'Pronto', 'Entregue'] as const;
export type Etapa = 0 | 1 | 2 | 3 | 4;

const POR_STATUS: Record<OrderStatus, Etapa> = {
  RASCUNHO: 0,
  AGUARDANDO_APROVACAO: 1,
  RECUSADO: 1,
  APROVADO: 2,
  EM_EXECUCAO: 2,
  PRONTO_ENTREGA: 3,
  ENTREGUE: 4,
};

export function etapaAtual(status: OrderStatus): Etapa {
  return POR_STATUS[status];
}

/** Um aditivo volta a pedir aprovação, mas o serviço já começou: o nível fica em Execução. */
export function etapaDaVareta(status: OrderStatus, execucaoJaIniciada: boolean): Etapa {
  const etapa = etapaAtual(status);
  return execucaoJaIniciada && etapa < 2 ? 2 : etapa;
}

/**
 * Altura do óleo, em % da lâmina. As cinco marcas ficam em 10, 30, 50, 70 e 90;
 * em execução o óleo passa da marca de Execução e para na metade do caminho até Pronto.
 */
export function nivelDaVareta(status: OrderStatus, execucaoJaIniciada: boolean): number {
  const emServico = status === 'EM_EXECUCAO' || (execucaoJaIniciada && etapaAtual(status) <= 2);
  return emServico ? 60 : etapaAtual(status) * 20 + 10;
}
