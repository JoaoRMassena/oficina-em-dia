import { formatCurrencyBRL, formatDateTimeBR } from '../../types/workshop';
import { ItensOrcamento } from '../ItensOrcamento';
import type { Consulta } from './useConsulta';

export function VersoesAnteriores({ d }: { d: Consulta }) {
  const { anteriores, decisions, versionItemsMap } = d;
  if (anteriores.length === 0) return null;

  return (
    <section aria-labelledby="titulo-anteriores" className="mt-8">
      <h2 id="titulo-anteriores" className="titulo-secao">Versões anteriores</h2>
      <p className="mt-2 text-sm text-apoio">Ficam guardadas como foram enviadas, para você comparar.</p>
      <div className="divide-y divide-linha">
        {anteriores.map((ver) => {
          const dec = decisions[ver.versionNumber];
          return (
            <details key={ver.id}>
              <summary className="flex min-h-12 cursor-pointer flex-wrap items-center gap-x-3 py-2">
                <strong className="font-semibold">Versão {ver.versionNumber}</strong>
                <span className="tabular-nums">{formatCurrencyBRL(ver.totalCents)}</span>
                <span className={`text-sm ${dec?.decision === 'APROVADO' ? 'text-aprovado' : dec ? 'text-recusado' : 'text-apoio'}`}>
                  {dec
                    ? `${dec.decision === 'APROVADO' ? 'aprovada' : 'recusada'} em ${formatDateTimeBR(dec.createdAt)}`
                    : 'sem resposta'}
                </span>
                <span className="elo ml-auto text-sm">ver itens</span>
              </summary>
              <div className="pb-4">
                {dec?.reason && <p className="mb-2 break-words text-apoio">Motivo: “{dec.reason}”</p>}
                <ItensOrcamento itens={versionItemsMap[ver.versionNumber] ?? []} />
              </div>
            </details>
          );
        })}
      </div>
    </section>
  );
}
