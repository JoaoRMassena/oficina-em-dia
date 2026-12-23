import { useEffect, useState } from 'react';
import { houveExecucao } from '../../services/workshopService';
import type { MergedWorkshopOrder } from '../../types/workshop';

/** Tokens cujo serviço já começou e que voltaram a depender do cliente (aditivo). */
export function useExecucaoIniciada(orders: MergedWorkshopOrder[]): ReadonlySet<string> {
  const chave = orders
    .filter((o) => o.liveVersion > 1 && (o.liveStatus === 'AGUARDANDO_APROVACAO' || o.liveStatus === 'RECUSADO'))
    .map((o) => o.order.publicToken)
    .sort()
    .join(' ');
  const [tokens, setTokens] = useState<ReadonlySet<string>>(() => new Set());

  useEffect(() => {
    let ativo = true;
    const candidatos = chave ? chave.split(' ') : [];
    void Promise.all(
      candidatos.map(async (token) => ((await houveExecucao(token).catch(() => false)) ? token : null))
    ).then((achados) => {
      if (ativo) setTokens(new Set(achados.filter((t): t is string => t !== null)));
    });
    return () => {
      ativo = false;
    };
  }, [chave]);

  return tokens;
}
