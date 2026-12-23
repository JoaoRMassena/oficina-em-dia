import React from 'react';
import { Andamento } from './consulta/Andamento';
import { Decisao } from './consulta/Decisao';
import { Moldura } from './consulta/Moldura';
import { Resumo } from './consulta/Resumo';
import { Servico } from './consulta/Servico';
import { Carregando, Indisponivel, SemConexao } from './consulta/Telas';
import { useConsulta } from './consulta/useConsulta';
import { VersoesAnteriores } from './consulta/VersoesAnteriores';

interface ClientConsultaViewProps {
  token: string;
  isWorkshopSignedIn: boolean;
  onBackToWorkshop: () => void;
}

export const ClientConsultaView: React.FC<ClientConsultaViewProps> = ({ token, ...volta }) => {
  const estado = useConsulta(token);
  const { consulta, loading, notFound, offline, retry } = estado;

  if (loading) return <Carregando volta={volta} />;
  if (offline && !consulta) return <SemConexao volta={volta} onRetry={retry} />;
  if (notFound || !consulta) return <Indisponivel volta={volta} />;

  const d = { ...estado, consulta };

  return (
    <Moldura volta={volta} oficina={consulta.workshopName}>
      <Resumo d={d} />
      <Servico d={d} />
      <Decisao d={d} />
      <Andamento d={d} />
      <VersoesAnteriores d={d} />
    </Moldura>
  );
};
