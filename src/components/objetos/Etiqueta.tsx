import { proposalValidityDays } from '../../domain/proposalPolicy';
import { resumoValidade } from '../../domain/validade';
import { Marca } from './Marca';

interface EtiquetaProps {
  publicadaEm: Date;
  /** Relógio de quem usa: a etiqueta vence com a página aberta. */
  agora: Date;
  oficina?: string;
  variante?: 'adesivo' | 'mini';
  className?: string;
}

export function Etiqueta({ publicadaEm, agora, oficina, variante = 'adesivo', className = '' }: EtiquetaProps) {
  const { data, vencida, prazo, diasRestantes } = resumoValidade(publicadaEm, agora);
  const titulo = vencida ? 'Venceu em' : 'Vale até';

  if (variante === 'mini') {
    return (
      <span
        className={`inline-block overflow-hidden whitespace-nowrap rounded-sm border bg-superficie text-center ${vencida ? 'border-[#5f6b6d] text-[#4d595b]' : 'border-petroleo'} ${className}`}
      >
        <span className={`block h-1.5 ${vencida ? 'bg-[#5f6b6d]' : 'bg-petroleo'}`} />
        <span className="block px-2 font-display text-lg font-bold leading-tight tabular-nums">
          {vencida ? 'Venceu' : 'Até'} {data}
        </span>
        <span className="block px-2 pb-0.5 text-xs leading-tight">{vencida ? 'sem validade' : prazo}</span>
      </span>
    );
  }

  return (
    <div className={`etiqueta ${className}`} data-vencida={vencida}>
      <div className="overflow-hidden rounded-md border-2 border-[var(--faixa)]">
        {oficina && (
          <p className="flex items-center gap-1.5 bg-[var(--faixa)] px-2 py-1.5 text-sm font-semibold leading-tight text-superficie">
            <Marca invertida className="h-4 w-4" />
            <span className="min-w-0 break-words">{oficina}</span>
          </p>
        )}
        <div className="px-3 pb-3 pt-1.5">
          <p className="text-sm font-semibold leading-none">{titulo}</p>
          <p className="font-display text-6xl font-bold leading-none tracking-tight tabular-nums">{data}</p>
          {/* um quadro por dia de validade, como os campos picotados do adesivo */}
          <div className="mt-2 flex gap-1" aria-hidden="true">
            {Array.from({ length: proposalValidityDays }, (_, i) => (
              <span
                key={i}
                className={`h-2.5 flex-1 border-[1.5px] border-[var(--faixa)] ${i < diasRestantes ? 'bg-[var(--faixa)]' : ''}`}
              />
            ))}
          </div>
          <p className="mt-1.5 text-sm font-medium leading-tight">{prazo}</p>
        </div>
      </div>
    </div>
  );
}
