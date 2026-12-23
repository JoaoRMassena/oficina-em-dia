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
    <tr>
      <td className="py-2 px-3">
        <select
          aria-label="Tipo"
          value={item.kind}
          onChange={(e) => void onUpdate(item, { kind: e.target.value as ItemKind })}
          className="px-2 py-1 text-xs border border-slate-200 rounded bg-white"
        >
          <option value="PECA">Peça</option>
          <option value="SERVICO">Serviço</option>
        </select>
      </td>
      <td className="py-2 px-3">
        <input
          type="text"
          value={desc}
          maxLength={VALIDATION_LIMITS.ITEM_DESC_MAX}
          onChange={(e) => setDesc(e.target.value)}
          onBlur={() => {
            if (desc.trim() && desc.trim() !== item.description) {
              void onUpdate(item, { description: desc.trim() });
            }
          }}
          className="w-full px-2 py-1 text-sm border border-transparent hover:border-slate-200 focus:border-blue-600 rounded focus:outline-none"
        />
      </td>
      <td className="py-2 px-3">
        <input
          type="number"
          step="0.1"
          min="0.1"
          max="1000"
          value={qty}
          onChange={(e) => setQty(e.target.value)}
          onBlur={() => {
            if (Number.isFinite(parsedQty) && parsedQty > 0 && parsedQty !== item.quantity) {
              void onUpdate(item, { quantity: parsedQty });
            }
          }}
          className="w-full px-2 py-1 text-sm font-mono tabular-nums text-right border border-transparent hover:border-slate-200 focus:border-blue-600 rounded focus:outline-none"
        />
      </td>
      <td className="py-2 px-3">
        <input
          type="number"
          step="0.01"
          min="0"
          value={price}
          onChange={(e) => setPrice(e.target.value)}
          onBlur={() => {
            if (unitPriceCents !== item.unitPriceCents) {
              void onUpdate(item, { unitPriceCents });
            }
          }}
          className="w-full px-2 py-1 text-sm font-mono tabular-nums text-right border border-transparent hover:border-slate-200 focus:border-blue-600 rounded focus:outline-none"
        />
      </td>
      <td className="py-2 px-3 text-right font-mono tabular-nums font-medium text-slate-900 whitespace-nowrap">
        {formatCurrencyBRL(previewTotal)}
      </td>
      <td className="py-2 px-2 text-right">
        <button
          type="button"
          onClick={() => void onRemove(item.id)}
          disabled={removing}
          aria-label="Remover item"
          className="p-1.5 text-slate-400 hover:text-red-600 rounded cursor-pointer"
        >
          <Trash2 className="w-4 h-4" />
        </button>
      </td>
    </tr>
  );
};
