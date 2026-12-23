import type { PublicStatus } from '../../types/workshop';

export const PROGRESS_STEPS: { key: string; label: string }[] = [
  { key: 'ORCAMENTO', label: 'Orçamento' },
  { key: 'APROVACAO', label: 'Aprovação' },
  { key: 'EXECUCAO', label: 'Em execução' },
  { key: 'PRONTO', label: 'Pronto p/ entrega' },
  { key: 'ENTREGUE', label: 'Entregue' },
];

export function getStepIndex(status: PublicStatus): number {
  switch (status) {
    case 'AGUARDANDO_APROVACAO':
    case 'RECUSADO':
      return 1;
    case 'APROVADO':
      return 1;
    case 'EM_EXECUCAO':
      return 2;
    case 'PRONTO_ENTREGA':
      return 3;
    case 'ENTREGUE':
      return 4;
  }
}
