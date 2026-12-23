import type { PublicStatus } from '../types/workshop';

export function podeDecidir(situacao: {
  status: PublicStatus;
  temVersao: boolean;
  itensCarregados: boolean;
  vencida: boolean;
  jaDecidiu: boolean;
}): boolean {
  return (
    situacao.status === 'AGUARDANDO_APROVACAO' &&
    situacao.temVersao &&
    situacao.itensCarregados &&
    !situacao.vencida &&
    !situacao.jaDecidiu
  );
}
