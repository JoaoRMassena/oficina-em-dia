import { expiresAt, isExpired } from './proposalPolicy';

export interface ResumoValidade {
  /** dd/mm do último dia. */
  data: string;
  vencida: boolean;
  prazo: string;
  /** 0 a 7; 0 no último dia e depois de vencida. */
  diasRestantes: number;
}

const inicioDoDia = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
const doisDigitos = (n: number) => String(n).padStart(2, '0');

export function resumoValidade(publicadaEm: Date, agora: Date): ResumoValidade {
  const vence = expiresAt(publicadaEm)!;
  const data = `${doisDigitos(vence.getDate())}/${doisDigitos(vence.getMonth() + 1)}`;
  if (isExpired(publicadaEm, agora)) return { data, vencida: true, prazo: 'peça uma nova versão', diasRestantes: 0 };

  const dias = Math.round((inicioDoDia(vence) - inicioDoDia(agora)) / 86_400_000);
  const prazo = dias <= 0 ? 'vence hoje' : dias === 1 ? 'vence amanhã' : `faltam ${dias} dias`;
  return { data, vencida: false, prazo, diasRestantes: Math.max(0, dias) };
}
