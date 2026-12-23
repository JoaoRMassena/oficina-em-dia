import React, { useMemo, useState } from 'react';
import { Aviso } from './Aviso';
import { ChevronDown, Search } from 'lucide-react';
import { GRUPOS, situarNoPatio, type GrupoPatio } from '../domain/patio';
import { STATUS_LABELS, type MergedWorkshopOrder, type OrderStatus } from '../types/workshop';
import { LinhaPatio, type Linha } from './patio/LinhaPatio';
import { useAgora } from './useAgora';
import { useExecucaoIniciada } from './patio/useExecucaoIniciada';
import './patio/patio.css';

interface OrderListDashboardProps {
  orders: MergedWorkshopOrder[];
  loading: boolean;
  workshopName: string;
  userEmail: string;
  onSelectOrder: (orderId: string) => void;
  onNewOrder: () => void;
  onCreateSampleOrder: () => Promise<void>;
}

type StatusFilter = 'TODOS' | OrderStatus;

export const OrderListDashboard: React.FC<OrderListDashboardProps> = ({
  orders,
  loading,
  workshopName,
  userEmail,
  onSelectOrder,
  onNewOrder,
  onCreateSampleOrder,
}) => {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('TODOS');
  const [creatingSample, setCreatingSample] = useState(false);
  const [erroExemplo, setErroExemplo] = useState<string | null>(null);
  const [mostrarEntregues, setMostrarEntregues] = useState(false);
  const agora = useAgora();
  const comExecucao = useExecucaoIniciada(orders);

  const filtrando = search.trim() !== '' || statusFilter !== 'TODOS';

  const linhas: Linha[] = useMemo(() => {
    const term = search.trim().toLowerCase();
    return orders
      .filter(({ order: o, liveStatus }) => {
        if (statusFilter !== 'TODOS' && liveStatus !== statusFilter) return false;
        if (!term) return true;
        return [o.clientName, o.vehicleModel, o.vehiclePlate, o.diagnosis].some((campo) =>
          campo.toLowerCase().includes(term)
        );
      })
      .map((item) => {
        // Enquanto aguarda, consulta.updatedAt é o instante da publicação (só a revogação o altera).
        const publicadaEm =
          item.liveStatus === 'AGUARDANDO_APROVACAO' && !item.consulta?.revokedAt
            ? (item.consulta?.updatedAt?.toDate() ?? null)
            : null;
        const situacao = situarNoPatio(
          {
            status: item.liveStatus,
            publicadaEm,
            revogado: Boolean(item.consulta?.revokedAt),
            execucaoIniciada: comExecucao.has(item.order.publicToken),
          },
          agora
        );
        return { ...item, publicadaEm, situacao };
      });
  }, [orders, search, statusFilter, agora, comExecucao]);

  const handleSampleClick = async () => {
    setCreatingSample(true);
    setErroExemplo(null);
    try {
      await onCreateSampleOrder();
    } catch (err) {
      setErroExemplo(err instanceof Error ? err.message : 'Tente de novo.');
    } finally {
      setCreatingSample(false);
    }
  };

  const exemplo = (
    <>
      <button
      type="button"
      onClick={handleSampleClick}
      disabled={creatingSample}
      className="cursor-pointer py-2 text-sm font-medium text-petroleo underline underline-offset-4 disabled:opacity-60"
    >
      {creatingSample ? 'Gerando exemplo...' : 'Gerar exemplo fictício'}
    </button>
      {erroExemplo && (
        <Aviso tom="recusado" papel="alert" className="mt-3 text-left">
          Não foi possível gerar o exemplo. {erroExemplo}
        </Aviso>
      )}
    </>
  );

  const grupo = (id: GrupoPatio, titulo: string) => {
    const doGrupo = linhas.filter((l) => l.situacao.grupo === id);
    const recolhivel = id === 'entregue';
    const aberto = !recolhivel || mostrarEntregues || filtrando;

    if (doGrupo.length === 0) {
      if (id !== 'voce' || filtrando) return null;
      return (
        <section key={id} className="mt-8">
          <h2 className="border-b-2 border-petroleo pb-1 text-2xl font-bold">{titulo}</h2>
          <p className="border-x border-b border-linha bg-superficie px-4 py-4 text-apoio">
            Nada esperando por você agora.
          </p>
        </section>
      );
    }

    const conteudo = (
      <>
        {titulo} <span className="ml-1 font-semibold text-apoio tabular-nums">{doGrupo.length}</span>
      </>
    );

    return (
      <section key={id} className="mt-8">
        <h2 className="border-b-2 border-petroleo text-2xl font-bold">
          {recolhivel && !filtrando ? (
            <button
              type="button"
              aria-expanded={aberto}
              onClick={() => setMostrarEntregues((v) => !v)}
              className="flex w-full cursor-pointer items-center gap-2 py-1 text-left font-bold"
            >
              <span>{conteudo}</span>
              <ChevronDown className={`h-5 w-5 ${aberto ? 'rotate-180' : ''}`} aria-hidden="true" />
            </button>
          ) : (
            <span className="block pb-1">{conteudo}</span>
          )}
        </h2>
        {aberto && (
          <ul className="patio-lista">
            {doGrupo.map((linha) => (
              <LinhaPatio key={linha.order.id} linha={linha} agora={agora} onAbrir={() => onSelectOrder(linha.order.id)} />
            ))}
          </ul>
        )}
      </section>
    );
  };

  return (
    <main className="mx-auto w-full max-w-6xl px-4 pb-16 pt-6 sm:px-6">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div className="min-w-0">
          <h1 className="text-5xl font-bold leading-none">Pátio</h1>
          <p className="mt-1.5 break-words text-sm text-apoio">
            <strong className="font-semibold text-tinta">{workshopName}</strong>
            <span className="block sm:ml-3 sm:inline">{userEmail}</span>
          </p>
        </div>

        {orders.length > 0 && (
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:gap-3">
            <label className="relative block sm:flex-1 lg:w-72 lg:flex-none">
              <span className="sr-only">Buscar atendimentos</span>
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-apoio" aria-hidden="true" />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Cliente, placa ou veículo"
                className="h-11 w-full rounded-md border border-linha bg-superficie pl-9 pr-3 placeholder:text-apoio"
              />
            </label>
            <label>
              <span className="sr-only">Filtrar por situação</span>
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value as StatusFilter)}
                className="h-11 w-full cursor-pointer rounded-md border border-linha bg-superficie px-3 sm:w-auto"
              >
                <option value="TODOS">Todas as situações</option>
                {(Object.keys(STATUS_LABELS) as OrderStatus[]).map((s) => (
                  <option key={s} value={s}>
                    {STATUS_LABELS[s]}
                  </option>
                ))}
              </select>
            </label>
          </div>
        )}
      </div>

      {loading ? (
        <div role="status" className="mt-8">
          <span className="sr-only">Carregando atendimentos</span>
          <div className="border-b-2 border-petroleo pb-1">
            <div className="h-6 w-44 bg-linha motion-safe:animate-pulse" />
          </div>
          <div className="patio-lista">
            {[1, 2, 3].map((i) => (
              <div key={i} className="flex items-center gap-4 border-b border-linha p-4 motion-safe:animate-pulse">
                <div className="h-9 w-24 rounded-md bg-linha" />
                <div className="h-4 flex-1 max-w-56 bg-linha" />
                <div className="h-2.5 flex-1 rounded-full bg-linha" />
              </div>
            ))}
          </div>
        </div>
      ) : orders.length === 0 ? (
        <div className="mt-10 flex flex-col items-center text-center">
          {/* vaga pintada no chão, vazia */}
          <div aria-hidden="true" className="flex h-32 w-64 items-start justify-center border-x-[6px] border-t-[6px] border-[#9fb0ac] pt-5">
            <span className="h-3 w-32 rounded-full bg-[#9fb0ac]" />
          </div>
          <h2 className="mt-6 text-3xl font-bold">Nenhum carro no pátio</h2>
          <p className="mt-1 max-w-md text-apoio">
            Abra o primeiro atendimento ou gere um exemplo fictício para percorrer o fluxo.
          </p>
          <button
            type="button"
            onClick={onNewOrder}
            className="mt-5 min-h-11 cursor-pointer rounded-md bg-petroleo px-5 font-semibold text-white hover:bg-petroleo-claro"
          >
            Criar primeiro atendimento
          </button>
          <div className="mt-2">{exemplo}</div>
        </div>
      ) : linhas.length === 0 ? (
        <div className="mt-10 text-center">
          <h2 className="text-3xl font-bold">Nenhum atendimento encontrado</h2>
          <button
            type="button"
            onClick={() => {
              setSearch('');
              setStatusFilter('TODOS');
            }}
            className="mt-3 cursor-pointer font-medium text-petroleo underline underline-offset-4"
          >
            Limpar busca e filtro
          </button>
        </div>
      ) : (
        <>
          {GRUPOS.map((g) => grupo(g.id, g.titulo))}
          <div className="mt-10">{exemplo}</div>
        </>
      )}
    </main>
  );
};
