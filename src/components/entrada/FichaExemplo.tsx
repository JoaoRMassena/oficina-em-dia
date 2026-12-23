import { useState } from 'react';
import { formatCurrencyBRL } from '../../types/workshop';
import { Etiqueta } from '../objetos/Etiqueta';
import { Placa } from '../objetos/Placa';
import { Vareta } from '../objetos/Vareta';

const ITENS: [string, number][] = [
  ['Pastilhas de freio dianteiras', 22000],
  ['Amortecedor dianteiro', 71000],
  ['Mão de obra e alinhamento', 69500],
];

/** Ficha fictícia presa na parede: apresenta os três objetos com que o app trabalha. */
export function FichaExemplo() {
  const [agora] = useState(() => new Date());
  const publicada = new Date(agora.getTime() - 86_400_000);

  return (
    <article aria-label="Exemplo de ficha" className="ficha-exemplo">
      {/* prendedor de prancheta */}
      <svg className="ficha-presilha" viewBox="0 0 120 34" aria-hidden="true">
        <path d="M44 14V8Q44 2 60 2T76 8V14" fill="none" stroke="#5d7673" strokeWidth="4" />
        <path d="M14 14H106L112 32H8Z" fill="#8a9f9c" />
        <path d="M8 27H112V32H8Z" fill="#5d7673" />
      </svg>

      <header className="flex items-start justify-between gap-3">
        <Placa placa="BRA2E19" tamanho="m" />
        <div className="text-right">
          <p className="font-display text-xl font-semibold leading-tight">Chevrolet Onix 2021</p>
          <p className="text-sm text-apoio">Exemplo fictício</p>
        </div>
      </header>

      <Vareta etapa={1} className="mt-5" />

      <ul className="mt-5 text-[0.9375rem]">
        {ITENS.map(([nome, centavos]) => (
          <li key={nome} className="ficha-item">
            <span className="min-w-0">{nome}</span>
            <span aria-hidden="true" className="ficha-pontos" />
            <span className="tabular-nums">{formatCurrencyBRL(centavos)}</span>
          </li>
        ))}
      </ul>

      <div className="mt-3 flex flex-wrap items-center justify-between gap-x-1 gap-y-5 border-t-2 border-petroleo pt-3">
        <div>
          <p className="text-sm text-apoio">Total do orçamento</p>
          <p className="font-display text-3xl font-bold sm:text-4xl leading-none tabular-nums">{formatCurrencyBRL(162500)}</p>
          <p className="mt-2 text-sm font-medium text-aguardando">Aguardando o cliente</p>
        </div>
        <Etiqueta publicadaEm={publicada} agora={agora} oficina="Auto Centro Bahia" className="ficha-etiqueta" />
      </div>
    </article>
  );
}
