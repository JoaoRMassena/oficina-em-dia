import { etapaDaVareta, nivelDaVareta } from '../../domain/progresso';
import { Eventos } from '../ficha/LinhaDoTempo';
import { Vareta } from '../objetos/Vareta';
import type { Consulta } from './useConsulta';

export function Andamento({ d }: { d: Consulta }) {
  const { consulta, timeline, execucaoIniciada } = d;
  return (
    <section aria-labelledby="titulo-andamento" className="mt-8">
      <h2 id="titulo-andamento" className="titulo-secao">Andamento do serviço</h2>
      <Vareta
        className="mt-4"
        etapa={etapaDaVareta(consulta.status, execucaoIniciada)}
        nivel={nivelDaVareta(consulta.status, execucaoIniciada)}
        recusado={consulta.status === 'RECUSADO'}
      />
      {timeline.length > 0 && (
        <details className="mt-4">
          <summary className="elo py-2">Ver tudo o que aconteceu ({timeline.length})</summary>
          <Eventos eventos={timeline} quem={(e) => (e.actorRole === 'CLIENTE' ? 'Você' : consulta.workshopName)} />
        </details>
      )}
    </section>
  );
}
