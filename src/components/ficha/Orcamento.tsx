import { formatCurrencyBRL, VALIDATION_LIMITS, type ItemKind } from '../../types/workshop';
import { ItensOrcamento } from '../ItensOrcamento';
import { ItemRascunho } from './ItemRascunho';
import type { Ficha } from './useFicha';

export function Orcamento({ f }: { f: Ficha }) {
  return (
    <section aria-labelledby="titulo-orcamento">
      {f.canEditBudget ? <Editor f={f} /> : <Publicado f={f} />}
    </section>
  );
}

function Publicado({ f }: { f: Ficha }) {
  const { liveVersion, effectiveConsulta, currentPublishedItems } = f;
  return (
    <>
      <h2 id="titulo-orcamento" className="titulo-secao">Orçamento, versão {liveVersion}</h2>
      <p className="mt-2 text-sm text-apoio">Publicado e congelado: é exatamente o que o cliente vê.</p>
      <div className="mt-3">
        <ItensOrcamento itens={currentPublishedItems} />
      </div>
      <Total centavos={effectiveConsulta?.currentTotalCents ?? 0} />
    </>
  );
}

function Total({ centavos }: { centavos: number }) {
  return (
    <p className="mt-4 flex items-baseline justify-between border-t-2 border-petroleo pt-2">
      <span className="font-semibold">Total</span>
      <span className="font-display text-4xl font-bold tabular-nums">{formatCurrencyBRL(centavos)}</span>
    </p>
  );
}

function Editor({ f }: { f: Ficha }) {
  const {
    draftItems, versionNotes, setVersionNotes, newKind, setNewKind, newDesc, setNewDesc, newQty, setNewQty,
    newPriceBRL, setNewPriceBRL, busyAction, liveStatus, liveVersion, proposalExpired, nextVersionNumber,
    draftTotalCents, handleAddItem, handleQuickItemUpdate, handleRemoveItem, handlePublishVersion,
  } = f;
  const aditivo = liveStatus === 'EM_EXECUCAO';

  return (
    <>
      <h2 id="titulo-orcamento" className="titulo-secao">
        {aditivo ? 'Serviço adicional' : 'Orçamento'}, versão {nextVersionNumber}
      </h2>
      <p className="mt-2 text-sm text-apoio">
        {proposalExpired
          ? `A versão ${liveVersion} venceu. A nova exige outra decisão do cliente.`
          : aditivo
            ? 'Só se apareceu peça ou serviço a mais. Publicar pausa o serviço até o cliente aprovar.'
            : liveStatus === 'RECUSADO'
              ? `A versão ${liveVersion} e a recusa continuam no histórico.`
              : 'Inclua peças e serviços. Depois de publicada, a versão não muda mais.'}
      </p>

      {draftItems.length > 0 ? (
        <ul className="mt-3 divide-y divide-linha">
          {draftItems.map((item) => (
            <ItemRascunho
              key={item.id}
              item={item}
              onUpdate={handleQuickItemUpdate}
              onRemove={handleRemoveItem}
              removing={busyAction === `del_${item.id}`}
            />
          ))}
        </ul>
      ) : (
        <p className="mt-3 rounded-md border-[1.5px] border-dashed border-[#9fb0ac] p-4 text-apoio">
          Nenhuma linha ainda. Inclua a primeira abaixo.
        </p>
      )}

      <form onSubmit={handleAddItem} className="mt-4 rounded-md bg-chapa p-3">
        <h3 className="text-lg font-semibold">Nova linha</h3>
        <div className="mt-2 grid grid-cols-2 gap-3 sm:grid-cols-[8rem_minmax(0,1fr)_5rem_8rem]">
          <label className="rotulo">
            Tipo
            <select className="campo" aria-label="Tipo do item" value={newKind} onChange={(e) => setNewKind(e.target.value as ItemKind)}>
              <option value="PECA">Peça</option>
              <option value="SERVICO">Serviço</option>
            </select>
          </label>
          <label className="rotulo order-first col-span-2 sm:order-none sm:col-span-1">
            Descrição
            <input className="campo" required maxLength={VALIDATION_LIMITS.ITEM_DESC_MAX} value={newDesc} onChange={(e) => setNewDesc(e.target.value)} placeholder="Ex: Jogo de pastilhas dianteiras" />
          </label>
          <label className="rotulo">
            Qtd
            <input type="number" step="0.1" min="0.1" max="1000" required className="campo tabular-nums" aria-label="Quantidade" value={newQty} onChange={(e) => setNewQty(e.target.value)} />
          </label>
          <label className="rotulo col-span-2 sm:col-span-1">
            Unitário (R$)
            <input type="number" step="0.01" min="0" required className="campo tabular-nums" aria-label="Preço unitário em reais" value={newPriceBRL} onChange={(e) => setNewPriceBRL(e.target.value)} />
          </label>
        </div>
        <button type="submit" className="botao mt-3" disabled={busyAction === 'addItem' || draftItems.length >= VALIDATION_LIMITS.MAX_ITEMS_PER_VERSION}>
          {busyAction === 'addItem' ? 'Incluindo...' : 'Incluir linha'}
        </button>
      </form>

      <label className="rotulo mt-4">
        Observações desta versão (opcional)
        <input className="campo" maxLength={VALIDATION_LIMITS.NOTES_MAX} value={versionNotes} onChange={(e) => setVersionNotes(e.target.value)} placeholder="Ex: garantia de 90 dias" />
      </label>

      <Total centavos={draftTotalCents} />

      {/* durante a execução a ação principal é concluir; o aditivo é secundário */}
      {aditivo && (
        <button type="button" className="botao mt-3" onClick={handlePublishVersion} disabled={busyAction === 'publish' || draftItems.length === 0}>
          {busyAction === 'publish' ? 'Publicando...' : `Publicar orçamento v${nextVersionNumber}`}
        </button>
      )}
    </>
  );
}
