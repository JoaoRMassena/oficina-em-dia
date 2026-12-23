import { ChevronDown } from 'lucide-react';
import { formatCurrencyBRL, formatDateTimeBR } from '../../types/workshop';
import { ItensOrcamento } from '../ItensOrcamento';
import type { Ficha } from './useFicha';

export function Historico({ f }: { f: Ficha }) {
  const { versions, decisions, versionItemsMap, expandedVersion, setExpandedVersion } = f;
  if (versions.length === 0) return null;

  return (
    <section aria-labelledby="titulo-versoes">
      <h2 id="titulo-versoes" className="titulo-secao">Versões publicadas</h2>
      <ul className="divide-y divide-linha">
        {versions.map((ver) => {
          const dec = decisions[ver.versionNumber];
          const aberta = expandedVersion === ver.versionNumber;
          return (
            <li key={ver.id}>
              <button
                type="button"
                aria-expanded={aberta}
                onClick={() => setExpandedVersion(aberta ? null : ver.versionNumber)}
                className="flex min-h-12 w-full cursor-pointer items-center justify-between gap-3 py-2 text-left"
              >
                <span className="flex flex-wrap items-baseline gap-x-3">
                  <strong className="font-semibold">Versão {ver.versionNumber}</strong>
                  <span className="tabular-nums">{formatCurrencyBRL(ver.totalCents)}</span>
                  <span className={`text-sm ${!dec ? 'text-aguardando' : dec.decision === 'APROVADO' ? 'text-aprovado' : 'text-recusado'}`}>
                    {!dec ? 'sem decisão' : `${dec.decision === 'APROVADO' ? 'aprovada' : 'recusada'} em ${formatDateTimeBR(dec.createdAt)}`}
                  </span>
                </span>
                <ChevronDown className={`h-5 w-5 shrink-0 ${aberta ? 'rotate-180' : ''}`} aria-hidden="true" />
              </button>
              {aberta && (
                <div className="space-y-3 pb-4">
                  {ver.notes && <p className="break-words text-apoio">Observações: {ver.notes}</p>}
                  {dec?.decision === 'RECUSADO' && dec.reason && (
                    <p className="break-words text-recusado">Motivo do cliente: {dec.reason}</p>
                  )}
                  <ItensOrcamento itens={versionItemsMap[ver.versionNumber] ?? []} />
                </div>
              )}
            </li>
          );
        })}
      </ul>
    </section>
  );
}
