import React from 'react';
import { ArrowLeft, Wrench } from 'lucide-react';
import { derivarDados } from './consulta/dados';
import { Decisao } from './consulta/Decisao';
import { Diagnostico } from './consulta/Diagnostico';
import { Identificacao } from './consulta/Identificacao';
import { LinhaDoTempo } from './consulta/LinhaDoTempo';
import { Orcamento } from './consulta/Orcamento';
import { Carregando, Indisponivel } from './consulta/Telas';
import { useConsulta } from './consulta/useConsulta';
import { VersoesAnteriores } from './consulta/VersoesAnteriores';

interface ClientConsultaViewProps {
  token: string;
  isWorkshopSignedIn: boolean;
  onBackToWorkshop: () => void;
}

export const ClientConsultaView: React.FC<ClientConsultaViewProps> = ({
  token,
  isWorkshopSignedIn,
  onBackToWorkshop,
}) => {
  const estado = useConsulta(token);
  const { consulta, loading, notFound } = estado;

  if (loading) return <Carregando />;
  if (notFound || !consulta) {
    return <Indisponivel isWorkshopSignedIn={isWorkshopSignedIn} onBackToWorkshop={onBackToWorkshop} />;
  }

  const d = derivarDados(estado, consulta);

  return (
    <div className="min-h-screen bg-slate-50 pb-12">
      {/* Cabeçalho simples de consulta pública */}
      <header className="bg-navy-900 text-white border-b border-navy-800">
        <div className="max-w-3xl mx-auto px-4 py-3.5 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5 min-w-0">
            <Wrench className="w-4 h-4 text-blue-400 shrink-0" aria-hidden="true" />
            <span className="font-semibold text-sm sm:text-base whitespace-nowrap truncate">
              Oficina em Dia
            </span>
          </div>
          {isWorkshopSignedIn ? (
            <button
              type="button"
              onClick={onBackToWorkshop}
              className="inline-flex items-center gap-1 text-xs font-medium text-blue-300 hover:text-white whitespace-nowrap shrink-0 cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Painel da oficina
            </button>
          ) : (
            <span className="text-xs text-slate-300 whitespace-nowrap shrink-0">
              Consulta do cliente
            </span>
          )}
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-4 pt-6 space-y-5">
        <Identificacao d={d} />
        <Diagnostico d={d} />
        <Orcamento d={d} />
        <Decisao d={d} />
        <VersoesAnteriores d={d} />
        <LinhaDoTempo d={d} />
      </main>
    </div>
  );
};
