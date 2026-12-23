import { Copy, ExternalLink } from 'lucide-react';
import type { Ficha } from './useFicha';

export function LinkCliente({ f }: { f: Ficha }) {
  const {
    order, onOpenClientRoute, copied, busyAction, effectiveConsulta, liveStatus, liveVersion, proposalExpired,
    publicUrl, handleCopyLink, handleRevokeLink,
  } = f;
  const revogado = Boolean(effectiveConsulta?.revokedAt);
  // enquanto espera a resposta, copiar o link é a ação principal e fica em "Próximo passo"
  const copiaNoProximoPasso = liveStatus === 'AGUARDANDO_APROVACAO' && !proposalExpired;

  return (
    <section aria-labelledby="titulo-link">
      <h2 id="titulo-link" className="titulo-secao">Link do cliente</h2>
      <p className="mt-2 text-sm text-apoio">
        {revogado
          ? 'Acesso revogado. O histórico continua aqui na oficina.'
          : liveVersion === 0
            ? 'O link começa a funcionar quando a primeira versão for publicada.'
            : 'Mande para o dono do carro. Ele abre sem criar conta.'}
      </p>
      {!revogado && liveVersion > 0 && (
        <>
          <p className="mt-2 break-all rounded-md border border-linha bg-superficie p-2.5 text-sm">{publicUrl}</p>
          <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-2">
            {!copiaNoProximoPasso && (
              <button type="button" className="botao" onClick={handleCopyLink}>
                <Copy className="h-4 w-4" aria-hidden="true" />
                {copied ? 'Link copiado' : 'Copiar link'}
              </button>
            )}
            <button type="button" className="elo inline-flex min-h-11 items-center gap-1.5" onClick={() => onOpenClientRoute(order.publicToken)}>
              <ExternalLink className="h-4 w-4" aria-hidden="true" />
              Abrir visão do cliente
            </button>
          </div>
        </>
      )}
      {effectiveConsulta && !revogado && (
        <button type="button" onClick={handleRevokeLink} disabled={busyAction !== null} className="mt-2 min-h-9 cursor-pointer text-sm text-recusado underline underline-offset-4 disabled:opacity-50">
          Revogar acesso por este link
        </button>
      )}
    </section>
  );
}
