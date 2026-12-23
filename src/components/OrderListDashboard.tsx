import React, { useMemo, useState } from 'react';
import { ChevronRight, Plus, Search, Sparkles } from 'lucide-react';
import {
  formatCurrencyBRL,
  formatDateTimeBR,
  STATUS_DOT_COLOR,
  STATUS_SHORT_LABELS,
  STATUS_TEXT_COLOR,
  type MergedWorkshopOrder,
  type OrderStatus,
} from '../types/workshop';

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

const FILTER_OPTIONS: { value: StatusFilter; label: string }[] = [
  { value: 'TODOS', label: 'Todos' },
  { value: 'RASCUNHO', label: 'Rascunho' },
  { value: 'AGUARDANDO_APROVACAO', label: 'Aguardando' },
  { value: 'APROVADO', label: 'Aprovados' },
  { value: 'RECUSADO', label: 'Recusados' },
  { value: 'EM_EXECUCAO', label: 'Em execução' },
  { value: 'PRONTO_ENTREGA', label: 'Prontos' },
  { value: 'ENTREGUE', label: 'Entregues' },
];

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

  const metrics = useMemo(() => {
    let aguardando = 0;
    let aprovadosOuExecucao = 0;
    let prontosOuEntregues = 0;
    for (const item of orders) {
      if (item.liveStatus === 'AGUARDANDO_APROVACAO') aguardando++;
      if (item.liveStatus === 'APROVADO' || item.liveStatus === 'EM_EXECUCAO') aprovadosOuExecucao++;
      if (item.liveStatus === 'PRONTO_ENTREGA' || item.liveStatus === 'ENTREGUE') prontosOuEntregues++;
    }
    return {
      total: orders.length,
      aguardando,
      aprovadosOuExecucao,
      prontosOuEntregues,
    };
  }, [orders]);

  const filteredOrders = useMemo(() => {
    const term = search.trim().toLowerCase();
    return orders.filter((item) => {
      if (statusFilter !== 'TODOS' && item.liveStatus !== statusFilter) {
        return false;
      }
      if (!term) return true;
      const o = item.order;
      return (
        o.clientName.toLowerCase().includes(term) ||
        o.vehicleModel.toLowerCase().includes(term) ||
        o.vehiclePlate.toLowerCase().includes(term) ||
        o.diagnosis.toLowerCase().includes(term)
      );
    });
  }, [orders, search, statusFilter]);

  const handleSampleClick = async () => {
    setCreatingSample(true);
    try {
      await onCreateSampleOrder();
    } finally {
      setCreatingSample(false);
    }
  };

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Cabeçalho do painel */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
        <div>
          <p className="text-xs text-slate-500 mb-1">
            {workshopName} · {userEmail}
          </p>
          <h1 className="text-2xl font-bold text-navy-900 tracking-tight">
            Painel de atendimentos
          </h1>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={handleSampleClick}
            disabled={creatingSample}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 disabled:opacity-60 text-slate-700 text-sm font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <Sparkles className="w-4 h-4 text-blue-700" aria-hidden="true" />
            <span>{creatingSample ? 'Gerando...' : 'Gerar exemplo fictício'}</span>
          </button>
          <button
            type="button"
            onClick={onNewOrder}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-navy-900 hover:bg-navy-800 text-white text-sm font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
            <span>Novo atendimento</span>
          </button>
        </div>
      </div>

      {/* Faixa de métricas operacionais reais */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <p className="text-xs text-slate-500">Total de atendimentos</p>
          <p className="text-2xl font-semibold text-navy-900 tabular-nums mt-1">{metrics.total}</p>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <p className="text-xs text-slate-500">Aguardando cliente</p>
          <p className="text-2xl font-semibold text-amber-700 tabular-nums mt-1">
            {metrics.aguardando}
          </p>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <p className="text-xs text-slate-500">Aprovados ou em execução</p>
          <p className="text-2xl font-semibold text-blue-700 tabular-nums mt-1">
            {metrics.aprovadosOuExecucao}
          </p>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <p className="text-xs text-slate-500">Prontos ou entregues</p>
          <p className="text-2xl font-semibold text-emerald-700 tabular-nums mt-1">
            {metrics.prontosOuEntregues}
          </p>
        </div>
      </div>

      {/* Busca e filtros de status */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="p-4 border-b border-slate-200 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="relative flex-1 max-w-md">
            <Search
              className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Buscar por cliente, placa ou veículo..."
              aria-label="Buscar atendimentos"
              className="w-full pl-9 pr-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:bg-white"
            />
          </div>

          <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg overflow-x-auto">
            {FILTER_OPTIONS.map((opt) => (
              <button
                key={opt.value}
                type="button"
                onClick={() => setStatusFilter(opt.value)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  statusFilter === opt.value
                    ? 'bg-white text-navy-900 shadow-xs'
                    : 'text-slate-600 hover:text-navy-900'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        {/* Estado de carregamento */}
        {loading ? (
          <div className="divide-y divide-slate-100">
            {[1, 2, 3].map((row) => (
              <div key={row} className="p-4 flex items-center justify-between animate-pulse">
                <div className="space-y-2">
                  <div className="h-4 w-48 bg-slate-200 rounded" />
                  <div className="h-3 w-64 bg-slate-100 rounded" />
                </div>
                <div className="h-4 w-24 bg-slate-200 rounded" />
              </div>
            ))}
          </div>
        ) : filteredOrders.length === 0 ? (
          <div className="p-10 text-center">
            <h2 className="text-base font-semibold text-navy-900 mb-1">
              {orders.length === 0
                ? 'Nenhum atendimento cadastrado ainda'
                : 'Nenhum atendimento encontrado para este filtro'}
            </h2>
            <p className="text-sm text-slate-500 max-w-md mx-auto mb-5">
              {orders.length === 0
                ? 'Crie o primeiro atendimento manualmente ou gere um exemplo fictício de Salvador para testar o fluxo completo.'
                : 'Tente limpar a busca ou selecionar outro status acima.'}
            </p>
            {orders.length === 0 && (
              <div className="flex flex-wrap items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={onNewOrder}
                  className="px-4 py-2 rounded-lg bg-navy-900 hover:bg-navy-800 text-white text-sm font-medium transition-colors cursor-pointer"
                >
                  Criar primeiro atendimento
                </button>
                <button
                  type="button"
                  onClick={handleSampleClick}
                  disabled={creatingSample}
                  className="px-4 py-2 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 text-sm font-medium transition-colors cursor-pointer"
                >
                  Gerar exemplo fictício
                </button>
              </div>
            )}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/70 text-xs font-medium text-slate-500">
                  <th className="py-3 px-4">Veículo e placa</th>
                  <th className="py-3 px-4">Cliente</th>
                  <th className="py-3 px-4">Versão</th>
                  <th className="py-3 px-4">Status atual</th>
                  <th className="py-3 px-4 text-right">Orçamento</th>
                  <th className="py-3 px-4 hidden md:table-cell">Atualizado</th>
                  <th className="py-3 px-4 text-right">Ação</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {filteredOrders.map(({ order, consulta, liveStatus, liveVersion }) => (
                  <tr
                    key={order.id}
                    onClick={() => onSelectOrder(order.id)}
                    className="hover:bg-slate-50 transition-colors cursor-pointer"
                  >
                    <td className="py-3.5 px-4">
                      <div className="font-medium text-navy-900">{order.vehicleModel}</div>
                      <div className="text-xs text-slate-500 font-mono tabular-nums mt-0.5">
                        {order.vehiclePlate} · {order.vehicleYear}
                      </div>
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="text-slate-900">{order.clientName}</div>
                      <div className="text-xs text-slate-500 font-mono tabular-nums mt-0.5">
                        {order.clientContact}
                      </div>
                    </td>
                    <td className="py-3.5 px-4 font-mono tabular-nums text-xs text-slate-700">
                      {liveVersion > 0 ? `v${liveVersion}` : 'Rascunho'}
                    </td>
                    <td className="py-3.5 px-4">
                      <span
                        className={`inline-flex items-center gap-2 text-xs font-medium ${STATUS_TEXT_COLOR[liveStatus]}`}
                      >
                        <span
                          className={`w-2 h-2 rounded-full shrink-0 ${STATUS_DOT_COLOR[liveStatus]}`}
                          aria-hidden="true"
                        />
                        <span>{STATUS_SHORT_LABELS[liveStatus]}</span>
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-right font-mono tabular-nums font-medium text-slate-900">
                      {consulta ? formatCurrencyBRL(consulta.currentTotalCents) : '—'}
                    </td>
                    <td className="py-3.5 px-4 hidden md:table-cell text-xs text-slate-500 font-mono tabular-nums">
                      {formatDateTimeBR(consulta?.updatedAt ?? order.updatedAt)}
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <span className="inline-flex items-center gap-1 text-xs font-medium text-blue-700 hover:text-blue-800 whitespace-nowrap">
                        Abrir
                        <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </main>
  );
};
