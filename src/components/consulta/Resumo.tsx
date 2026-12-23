import { formatCurrencyBRL, formatDateTimeBR, type PublicStatus } from '../../types/workshop';
import { Etiqueta } from '../objetos/Etiqueta';
import { Placa } from '../objetos/Placa';
import type { Consulta } from './useConsulta';

const SITUACAO: Record<PublicStatus, [string, string]> = {
  AGUARDANDO_APROVACAO: ['Falta a sua resposta', 'Nada é feito no carro antes de você aprovar.'],
  RECUSADO: ['Você recusou este orçamento', 'Se a oficina mandar outra proposta, ela aparece neste mesmo link.'],
  APROVADO: ['Aprovado por você', 'Agora é com a oficina. O andamento aparece aqui.'],
  EM_EXECUCAO: ['Seu carro está em serviço', 'Acompanhe por aqui, sem precisar ligar.'],
  PRONTO_ENTREGA: ['Seu carro está pronto', 'Combine a retirada com a oficina.'],
  ENTREGUE: ['Carro entregue', 'O registro do que foi feito continua aqui.'],
};

export function Resumo({ d }: { d: Consulta }) {
  const { consulta, versao, vencida, now, execucaoIniciada, podeResponder } = d;
  const esperando = consulta.status === 'AGUARDANDO_APROVACAO';
  const publicadaEm = versao?.createdAt?.toDate();
  const aditivo = esperando && execucaoIniciada;
  const [titulo, explicacao] = esperando && vencida
    ? ['Esta proposta venceu', 'Peça à oficina uma versão nova. Ela aparece neste mesmo link.']
    : aditivo
      ? ['Apareceu um item a mais', 'O serviço já tinha começado. A oficina precisa da sua resposta para este orçamento novo.']
      : SITUACAO[consulta.status];

  return (
    <section aria-labelledby="titulo-situacao">
      <p className="break-words text-apoio">Para {consulta.clientName}</p>
      <h1 id="titulo-situacao" className="text-4xl font-bold leading-none">{titulo}</h1>
      <p className="mt-2">{explicacao}</p>

      {/* a conferência que qualquer um faz primeiro: é mesmo o meu carro? */}
      <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2">
        <Placa placa={consulta.vehiclePlate} tamanho="m" />
        <p className="min-w-0 flex-1 basis-40 break-words font-display text-2xl font-semibold leading-tight">
          {consulta.vehicleModel} <span className="font-sans text-base font-normal text-apoio">{consulta.vehicleYear}</span>
        </p>
      </div>

      <div className="folha mt-4 flex flex-wrap items-center justify-between gap-4 border-t-[6px] border-t-petroleo p-4">
        <div>
          <p className="font-semibold">{esperando ? 'Total do orçamento' : 'Total'}</p>
          <p className="font-display text-5xl font-bold leading-none tabular-nums sm:text-6xl">
            {formatCurrencyBRL(consulta.currentTotalCents)}
          </p>
          <p className="mt-2 text-sm text-apoio">
            Versão {consulta.currentVersion}
            {publicadaEm && `, enviada em ${formatDateTimeBR(versao?.createdAt)}`}
          </p>
        </div>
        {esperando && publicadaEm && <Etiqueta publicadaEm={publicadaEm} agora={now} oficina={consulta.workshopName} className="mx-auto sm:mx-0" />}
      </div>

      {podeResponder && (
        <a href="#resposta" className="elo mt-3 inline-block py-2">
          Ler os itens e responder
        </a>
      )}
    </section>
  );
}
