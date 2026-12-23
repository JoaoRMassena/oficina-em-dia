import React, { useEffect, useState } from 'react';
import { Trash2 } from 'lucide-react';
import {
  computeItemTotalCents,
  formatCurrencyBRL,
  VALIDATION_LIMITS,
  type DraftBudgetItem,
  type ItemKind,
} from '../../types/workshop';

interface ItemRascunhoProps {
  item: DraftBudgetItem;
  onUpdate: (
    item: DraftBudgetItem,
    patch: Partial<{ kind: ItemKind; description: string; quantity: number; unitPriceCents: number }>
  ) => Promise<void>;
  onRemove: (itemId: string) => Promise<void>;
  removing: boolean;
}

export const ItemRascunho: React.FC<ItemRascunhoProps> = ({ item, onUpdate, onRemove, removing }) => {
  const [desc, setDesc] = useState(item.description);
  const [qty, setQty] = useState(String(item.quantity));
  const [price, setPrice] = useState((item.unitPriceCents / 100).toFixed(2));

  useEffect(() => {
    setDesc(item.description);
    setQty(String(item.quantity));
    setPrice((item.unitPriceCents / 100).toFixed(2));
  }, [item]);

  const parsedQty = Number(qty.replace(',', '.'));
  const parsedPrice = Number(price.replace(',', '.'));
  const unitPriceCents =
    Number.isFinite(parsedPrice) && parsedPrice >= 0 ? Math.round(parsedPrice * 100) : item.unitPriceCents;
  const previewTotal = computeItemTotalCents(
    Number.isFinite(parsedQty) && parsedQty > 0 ? parsedQty : item.quantity,
    unitPriceCents
  );

  return (
    <li className="grid grid-cols-2 gap-2 py-3 sm:grid-cols-[8rem_minmax(0,1fr)_minmax(0,1fr)]">
      <input
        type="text"
        aria-label="Descrição"
        className="campo col-span-2 sm:col-span-3"
        value={desc}
        maxLength={VALIDATION_LIMITS.ITEM_DESC_MAX}
        onChange={(e) => setDesc(e.target.value)}
        onBlur={() => {
          if (desc.trim() && desc.trim() !== item.description) void onUpdate(item, { description: desc.trim() });
        }}
      />
      <select aria-label="Tipo" className="campo col-span-2 sm:col-span-1" value={item.kind} onChange={(e) => void onUpdate(item, { kind: e.target.value as ItemKind })}>
        <option value="PECA">Peça</option>
        <option value="SERVICO">Serviço</option>
      </select>
      <label className="rotulo flex items-center gap-1.5">
        Qtd
        <input
          type="number"
          step="0.1"
          min="0.1"
          max="1000"
          aria-label="Quantidade"
          className="campo tabular-nums"
          value={qty}
          onChange={(e) => setQty(e.target.value)}
          onBlur={() => {
            if (Number.isFinite(parsedQty) && parsedQty > 0 && parsedQty !== item.quantity) {
              void onUpdate(item, { quantity: parsedQty });
            }
          }}
        />
      </label>
      <label className="rotulo flex items-center gap-1.5">
        R$
        <input
          type="number"
          step="0.01"
          min="0"
          aria-label="Preço unitário em reais"
          className="campo tabular-nums"
          value={price}
          onChange={(e) => setPrice(e.target.value)}
          onBlur={() => {
            if (unitPriceCents !== item.unitPriceCents) void onUpdate(item, { unitPriceCents });
          }}
        />
      </label>
      <div className="col-span-2 flex items-center justify-between sm:col-span-3">
        <button
          type="button"
          onClick={() => void onRemove(item.id)}
          disabled={removing}
          aria-label="Remover item"
          className="inline-flex min-h-9 cursor-pointer items-center gap-1.5 text-sm font-medium text-apoio hover:text-recusado"
        >
          <Trash2 className="h-4 w-4" aria-hidden="true" />
          Remover
        </button>
        <span className="font-semibold tabular-nums">{formatCurrencyBRL(previewTotal)}</span>
      </div>
    </li>
  );
};
