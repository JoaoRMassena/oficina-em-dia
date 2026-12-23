import { formatDateTimeBR, type TimelineEvent } from '../../types/workshop';

export function Eventos({ eventos, quem }: { eventos: TimelineEvent[]; quem: (evento: TimelineEvent) => string }) {
  return (
    <ol className="mt-3 border-l-2 border-[#9fb0ac]">
      {eventos.map((evt) => (
        <li key={evt.id} className="relative pb-4 pl-4 last:pb-0">
          <span aria-hidden="true" className="absolute -left-[5px] top-2 h-2 w-2 rounded-full bg-petroleo" />
          <p className="break-words leading-snug">{evt.description}</p>
          <p className="text-sm text-apoio tabular-nums">
            {quem(evt)}, {formatDateTimeBR(evt.createdAt)}
          </p>
        </li>
      ))}
    </ol>
  );
}

export function LinhaDoTempo({ eventos }: { eventos: TimelineEvent[] }) {
  return (
    <section aria-labelledby="titulo-historico">
      <h2 id="titulo-historico" className="titulo-secao">Histórico</h2>
      {eventos.length === 0 ? (
        <p className="mt-2 text-sm text-apoio">Os registros aparecem a partir da primeira publicação.</p>
      ) : (
        <Eventos eventos={eventos} quem={(e) => (e.actorRole === 'CLIENTE' ? 'Cliente' : 'Oficina')} />
      )}
    </section>
  );
}
