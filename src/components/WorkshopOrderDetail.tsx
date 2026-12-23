import React from 'react';
import { Cabecalho } from './ficha/Cabecalho';
import { DadosAtendimento } from './ficha/DadosAtendimento';
import { Historico } from './ficha/Historico';
import { LinhaDoTempo } from './ficha/LinhaDoTempo';
import { LinkCliente } from './ficha/LinkCliente';
import { Orcamento } from './ficha/Orcamento';
import { ProximoPasso } from './ficha/ProximoPasso';
import { useFicha, type WorkshopOrderDetailProps } from './ficha/useFicha';

export const WorkshopOrderDetail: React.FC<WorkshopOrderDetailProps> = (props) => {
  const f = useFicha(props);
  const { feedback } = f;

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <Cabecalho f={f} />

      {feedback && (
        <div
          className={`mb-6 p-4 rounded-xl border text-sm ${
            feedback.type === 'ok'
              ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
              : 'bg-red-50 border-red-200 text-red-900'
          }`}
        >
          {feedback.text}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-8 space-y-6">
          <DadosAtendimento f={f} />
          <Orcamento f={f} />
          <Historico f={f} />
        </div>
        <aside className="lg:col-span-4 space-y-6">
          <LinkCliente f={f} />
          <ProximoPasso f={f} />
          <LinhaDoTempo f={f} />
        </aside>
      </div>
    </main>
  );
};
