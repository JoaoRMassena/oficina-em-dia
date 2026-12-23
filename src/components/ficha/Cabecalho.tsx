import { ArrowLeft } from 'lucide-react';
import { etapaDaVareta, nivelDaVareta } from '../../domain/progresso';
import { Placa } from '../objetos/Placa';
import { Vareta } from '../objetos/Vareta';
import type { Ficha } from './useFicha';

export function Cabecalho({ f }: { f: Ficha }) {
  const { order, onBack, liveStatus, execucaoIniciada } = f;
  return (
    <header>
      <button type="button" onClick={onBack} className="inline-flex min-h-11 cursor-pointer items-center gap-1.5 font-medium text-petroleo">
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        Voltar ao pátio
      </button>

      <div className="mt-2 flex flex-wrap items-center gap-x-5 gap-y-3">
        <Placa placa={order.vehiclePlate} tamanho="m" />
        <div className="min-w-0 flex-1 basis-56">
          <h1 className="break-words text-4xl font-bold leading-none">
            {order.vehicleModel} <span className="font-sans text-lg font-normal text-apoio">{order.vehicleYear}</span>
          </h1>
          <p className="mt-1.5 break-words text-apoio">
            <strong className="font-semibold text-tinta">{order.clientName}</strong>
            <span className="ml-3">{order.clientContact}</span>
          </p>
        </div>
      </div>

      <Vareta
        className="mt-5"
        etapa={etapaDaVareta(liveStatus, execucaoIniciada)}
        nivel={nivelDaVareta(liveStatus, execucaoIniciada)}
        recusado={liveStatus === 'RECUSADO'}
      />
    </header>
  );
}
