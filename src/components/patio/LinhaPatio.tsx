import { AlertTriangle, Check, Clock, X } from 'lucide-react';
import type { Sinal, situarNoPatio } from '../../domain/patio';
import { formatCurrencyBRL, type MergedWorkshopOrder } from '../../types/workshop';
import { Etiqueta } from '../objetos/Etiqueta';
import { Placa } from '../objetos/Placa';
import { Vareta } from '../objetos/Vareta';

export interface Linha extends MergedWorkshopOrder {
  situacao: ReturnType<typeof situarNoPatio>;
  publicadaEm: Date | null;
}

const SINAIS: Record<Sinal, { cor: string; Icone: typeof Check | null }> = {
  neutro: { cor: 'text-apoio', Icone: null },
  aprovado: { cor: 'text-aprovado', Icone: Check },
  aguardando: { cor: 'text-aguardando', Icone: Clock },
  recusado: { cor: 'text-recusado', Icone: X },
};

export function LinhaPatio({ linha, agora, onAbrir }: { linha: Linha; agora: Date; onAbrir: () => void }) {
  const { order, consulta, liveStatus, liveVersion, situacao, publicadaEm } = linha;
  const { cor, Icone } = SINAIS[situacao.sinal];
  const IconeFinal = situacao.vencido ? AlertTriangle : Icone;
  const esperaVoce = situacao.grupo === 'voce';
  const mostraEtiqueta = liveStatus === 'AGUARDANDO_APROVACAO' && publicadaEm !== null;

  return (
    <li className="patio-linha">
      <Placa placa={order.vehiclePlate} tamanho="p" className="[grid-area:placa]" />

      <div className="min-w-0 [grid-area:carro]">
        <p className="break-words font-display text-xl font-semibold leading-tight">
          {order.vehicleModel} <span className="font-sans text-sm font-normal text-apoio">{order.vehicleYear}</span>
        </p>
        <p className="break-words text-sm text-apoio">{order.clientName}</p>
      </div>

      <Vareta
        className="[grid-area:vareta]"
        variante="curta"
        etapa={situacao.etapa}
        nivel={situacao.nivel}
        recusado={liveStatus === 'RECUSADO'}
        legenda={
          <span className={`inline-flex items-start gap-1.5 font-medium ${cor}`}>
            {IconeFinal && <IconeFinal className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />}
            {situacao.legenda}
          </span>
        }
      />

      <div className="patio-valor [grid-area:valor]">
        {consulta ? (
          <p className="font-display text-2xl font-semibold leading-none tabular-nums">
            {formatCurrencyBRL(consulta.currentTotalCents)}
          </p>
        ) : (
          <p className="text-sm text-apoio">sem valor</p>
        )}
        {liveVersion > 1 && <p className="mt-0.5 text-xs text-apoio">versão {liveVersion}</p>}
      </div>

      {mostraEtiqueta && (
        <Etiqueta variante="mini" publicadaEm={publicadaEm} agora={agora} className="patio-selo [grid-area:selo]" />
      )}

      {/* o botão cobre a linha inteira: um único alvo por atendimento */}
      <button
        type="button"
        onClick={onAbrir}
        aria-label={`${situacao.acao}: ${order.vehicleModel}, placa ${order.vehiclePlate}, ${order.clientName}`}
        className={`patio-acao [grid-area:acao] ${esperaVoce ? 'patio-acao--voce' : ''}`}
      >
        {situacao.acao}
      </button>
    </li>
  );
}
