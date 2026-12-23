import { Check, Copy, ExternalLink } from 'lucide-react';
import type { Ficha } from './useFicha';

export function LinkCliente({ f }: { f: Ficha }) {
  const { order, onOpenClientRoute, copied, busyAction, effectiveConsulta, liveVersion, publicUrl, handleCopyLink, handleRevokeLink } = f;
  return (
    <>
          {/* Card A: Link público do cliente */}
          <section className="bg-white border border-slate-200 rounded-xl p-5">
            <h2 className="text-sm font-semibold text-navy-900 mb-1">
              Link individual do cliente
            </h2>
            <p className="text-xs text-slate-500 mb-3 leading-relaxed">
              {effectiveConsulta?.revokedAt
                ? 'Acesso do cliente revogado. O histórico permanece disponível para a oficina.'
                : liveVersion === 0
                ? 'O link já foi gerado com token seguro. Publique a v1 para que o cliente visualize o orçamento.'
                : 'Compartilhe este endereço com o proprietário do veículo. Não exige login.'}
            </p>

            <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-200 font-mono text-xs text-slate-700 break-all mb-3">
              {publicUrl}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleCopyLink}
                disabled={Boolean(effectiveConsulta?.revokedAt)}
                className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-navy-900 hover:bg-navy-800 text-white text-xs font-medium cursor-pointer whitespace-nowrap"
              >
                {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copied ? 'Link copiado' : 'Copiar link'}</span>
              </button>
              <button
                type="button"
                onClick={() => onOpenClientRoute(order.publicToken)}
                disabled={Boolean(effectiveConsulta?.revokedAt)}
                className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 text-xs font-medium cursor-pointer whitespace-nowrap"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                <span>Abrir visão do cliente</span>
              </button>
            </div>
            {effectiveConsulta && !effectiveConsulta.revokedAt && (
              <button type="button" onClick={handleRevokeLink} disabled={busyAction !== null}
                className="mt-3 text-xs text-red-700 underline disabled:opacity-50">
                Revogar acesso por este link
              </button>
            )}
          </section>
    </>
  );
}
