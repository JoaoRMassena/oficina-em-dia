import { Plus, Send } from 'lucide-react';
import { formatCurrencyBRL, VALIDATION_LIMITS, type ItemKind } from '../../types/workshop';
import { ItemRascunho } from './ItemRascunho';
import type { Ficha } from './useFicha';

export function Orcamento({ f }: { f: Ficha }) {
  const { draftItems, versionNotes, setVersionNotes, newKind, setNewKind, newDesc, setNewDesc, newQty, setNewQty, newPriceBRL, setNewPriceBRL, busyAction, effectiveConsulta, liveStatus, liveVersion, proposalExpired, canEditBudget, nextVersionNumber, draftTotalCents, handleAddItem, handleQuickItemUpdate, handleRemoveItem, handlePublishVersion, currentPublishedItems } = f;
  return (
    <>
          {/* Editor disponível para rascunho, recusa, vencimento e aditivo. */}
          {canEditBudget ? (
            <section className="bg-white border border-slate-200 rounded-xl p-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4">
                <div>
                  <h2 className="text-base font-semibold text-navy-900">
                    {proposalExpired
                      ? `Renovar proposta — Orçamento v${nextVersionNumber}`
                      : liveStatus === 'EM_EXECUCAO'
                        ? `Propor serviço adicional — Orçamento v${nextVersionNumber}`
                        : liveStatus === 'RECUSADO'
                          ? `Preparar nova proposta — Orçamento v${nextVersionNumber}`
                          : 'Montagem do orçamento — Versão v1'}
                  </h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    {proposalExpired
                      ? `A v${liveVersion} venceu. A nova versão exige outra decisão do cliente.`
                      : liveStatus === 'EM_EXECUCAO'
                        ? 'Ao publicar o aditivo, a execução será pausada até nova aprovação.'
                        : liveStatus === 'RECUSADO'
                          ? `A versão v${liveVersion} e a recusa permanecem no histórico.`
                          : 'Adicione peças e serviços antes de publicar a proposta.'}
                  </p>
                </div>
                <div className="text-right">
                  <span className="text-xs text-slate-500 block">Total da proposta</span>
                  <span className="text-xl font-bold text-navy-900 font-mono tabular-nums">
                    {formatCurrencyBRL(draftTotalCents)}
                  </span>
                </div>
              </div>

              {/* Lista editável de itens */}
              {draftItems.length > 0 ? (
                <div className="overflow-x-auto border border-slate-200 rounded-lg mb-5">
                  <table className="w-full text-left border-collapse text-sm">
                    <thead>
                      <tr className="bg-slate-50 border-b border-slate-200 text-xs font-medium text-slate-500">
                        <th className="py-2.5 px-3">Tipo</th>
                        <th className="py-2.5 px-3">Descrição</th>
                        <th className="py-2.5 px-3 w-20 text-right">Qtd</th>
                        <th className="py-2.5 px-3 w-28 text-right">Unit. (R$)</th>
                        <th className="py-2.5 px-3 text-right">Subtotal</th>
                        <th className="py-2.5 px-2 w-10" />
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {draftItems.map((item) => (
                        <ItemRascunho
                          key={item.id}
                          item={item}
                          onUpdate={handleQuickItemUpdate}
                          onRemove={handleRemoveItem}
                          removing={busyAction === `del_${item.id}`}
                        />
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="p-6 border border-dashed border-slate-300 rounded-lg text-center text-sm text-slate-500 mb-5">
                  Nenhuma peça ou serviço adicionado ainda. Use o formulário abaixo para incluir a primeira linha.
                </div>
              )}

              {/* Formulário para adicionar linha */}
              <form
                onSubmit={handleAddItem}
                className="p-4 rounded-lg bg-slate-50 border border-slate-200 mb-5"
              >
                <p className="text-xs font-medium text-slate-700 mb-3">Adicionar linha ao orçamento</p>
                <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
                  <div className="sm:col-span-2">
                    <select
                      aria-label="Tipo do item"
                      value={newKind}
                      onChange={(e) => setNewKind(e.target.value as ItemKind)}
                      className="w-full px-2.5 py-2 text-sm bg-white border border-slate-300 rounded-lg"
                    >
                      <option value="PECA">Peça</option>
                      <option value="SERVICO">Serviço</option>
                    </select>
                  </div>
                  <div className="sm:col-span-5">
                    <input
                      type="text"
                      required
                      maxLength={VALIDATION_LIMITS.ITEM_DESC_MAX}
                      value={newDesc}
                      onChange={(e) => setNewDesc(e.target.value)}
                      placeholder="Ex: Jogo de pastilhas dianteiras"
                      className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <input
                      type="number"
                      step="0.1"
                      min="0.1"
                      max="1000"
                      required
                      value={newQty}
                      onChange={(e) => setNewQty(e.target.value)}
                      placeholder="Qtd"
                      aria-label="Quantidade"
                      className="w-full px-3 py-2 text-sm font-mono tabular-nums bg-white border border-slate-300 rounded-lg text-right"
                    />
                  </div>
                  <div className="sm:col-span-3">
                    <input
                      type="number"
                      step="0.01"
                      min="0"
                      required
                      value={newPriceBRL}
                      onChange={(e) => setNewPriceBRL(e.target.value)}
                      placeholder="Unitário R$"
                      aria-label="Preço unitário em reais"
                      className="w-full px-3 py-2 text-sm font-mono tabular-nums bg-white border border-slate-300 rounded-lg text-right"
                    />
                  </div>
                </div>
                <div className="mt-3 flex justify-end">
                  <button
                    type="submit"
                    disabled={busyAction === 'addItem' || draftItems.length >= VALIDATION_LIMITS.MAX_ITEMS_PER_VERSION}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-blue-700 hover:bg-blue-600 disabled:opacity-50 text-white text-xs font-medium cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{busyAction === 'addItem' ? 'Adicionando...' : 'Incluir linha'}</span>
                  </button>
                </div>
              </form>

              {/* Observações da versão + Botão Publicar */}
              <div className="space-y-4 pt-3 border-t border-slate-100">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Observações da versão v{nextVersionNumber} (opcional)
                  </label>
                  <input
                    type="text"
                    maxLength={VALIDATION_LIMITS.NOTES_MAX}
                    value={versionNotes}
                    onChange={(e) => setVersionNotes(e.target.value)}
                    placeholder="Ex: Garantia de 90 dias. Previsão de entrega no mesmo dia após aprovação."
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                  />
                </div>

                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <p className="text-xs text-slate-500">
                    Ao publicar, a versão v{nextVersionNumber} fica imutável para avaliação do cliente.
                  </p>
                  <button
                    type="button"
                    onClick={handlePublishVersion}
                    disabled={busyAction === 'publish' || draftItems.length === 0}
                    className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg bg-navy-900 hover:bg-navy-800 disabled:opacity-50 text-white text-sm font-medium cursor-pointer whitespace-nowrap shrink-0"
                  >
                    <Send className="w-4 h-4" aria-hidden="true" />
                    <span>
                      {busyAction === 'publish'
                        ? 'Publicando...'
                        : `Publicar orçamento v${nextVersionNumber}`}
                    </span>
                  </button>
                </div>
              </div>
            </section>
          ) : (
            /* Versão vigente bloqueada (AGUARDANDO_APROVACAO, APROVADO, EM_EXECUCAO, PRONTO_ENTREGA, ENTREGUE) */
            <section className="bg-white border border-slate-200 rounded-xl p-6">
              <div className="flex items-center justify-between gap-4 mb-4">
                <div>
                  <h2 className="text-base font-semibold text-navy-900">
                    Orçamento vigente — v{liveVersion}
                  </h2>
                  <p className="text-xs text-slate-500">
                    Versão publicada e congelada para rastreabilidade da decisão do cliente.
                  </p>
                </div>
                <div className="text-right">
                  <span className="text-xs text-slate-500 block">Total aprovado/publicado</span>
                  <span className="text-xl font-bold text-navy-900 font-mono tabular-nums">
                    {effectiveConsulta ? formatCurrencyBRL(effectiveConsulta.currentTotalCents) : '—'}
                  </span>
                </div>
              </div>

              <div className="overflow-x-auto border border-slate-200 rounded-lg">
                <table className="w-full text-left border-collapse text-sm">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-200 text-xs font-medium text-slate-500">
                      <th className="py-2.5 px-3">Tipo</th>
                      <th className="py-2.5 px-3">Descrição</th>
                      <th className="py-2.5 px-3 text-right">Qtd</th>
                      <th className="py-2.5 px-3 text-right">Unitário</th>
                      <th className="py-2.5 px-3 text-right">Subtotal</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {currentPublishedItems.map((item) => (
                      <tr key={item.id}>
                        <td className="py-2.5 px-3 text-xs font-medium text-slate-600">
                          {item.kind === 'PECA' ? 'Peça' : 'Serviço'}
                        </td>
                        <td className="py-2.5 px-3 text-slate-900">{item.description}</td>
                        <td className="py-2.5 px-3 text-right font-mono tabular-nums text-slate-700">
                          {item.quantity}
                        </td>
                        <td className="py-2.5 px-3 text-right font-mono tabular-nums text-slate-700">
                          {formatCurrencyBRL(item.unitPriceCents)}
                        </td>
                        <td className="py-2.5 px-3 text-right font-mono tabular-nums font-medium text-slate-900">
                          {formatCurrencyBRL(item.totalCents)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          )}
    </>
  );
}
