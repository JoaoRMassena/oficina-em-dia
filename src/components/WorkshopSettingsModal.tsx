import React, { useState } from 'react';
import { X } from 'lucide-react';
import { VALIDATION_LIMITS } from '../types/workshop';

interface WorkshopSettingsModalProps {
  initialName: string;
  initialNeighborhood: string;
  onClose: () => void;
  onSave: (workshopName: string, neighborhood: string) => Promise<void>;
}

export const WorkshopSettingsModal: React.FC<WorkshopSettingsModalProps> = ({
  initialName,
  initialNeighborhood,
  onClose,
  onSave,
}) => {
  const [workshopName, setWorkshopName] = useState(initialName);
  const [neighborhood, setNeighborhood] = useState(initialNeighborhood);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSaving(true);
    try {
      await onSave(workshopName, neighborhood);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao salvar perfil da oficina.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-navy-950/60 flex items-center justify-center p-4">
      <div className="bg-white border border-slate-200 rounded-xl w-full max-w-md overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
          <h2 className="text-base font-semibold text-navy-900">Dados da oficina</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar"
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {error && (
            <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-800">
              {error}
            </div>
          )}

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1.5">
              Nome da oficina (exibido ao cliente no link) *
            </label>
            <input
              type="text"
              required
              minLength={VALIDATION_LIMITS.WORKSHOP_NAME_MIN}
              maxLength={VALIDATION_LIMITS.WORKSHOP_NAME_MAX}
              value={workshopName}
              onChange={(e) => setWorkshopName(e.target.value)}
              placeholder="Ex: Auto Centro Bahia"
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1.5">
              Bairro / Cidade
            </label>
            <input
              type="text"
              maxLength={VALIDATION_LIMITS.NEIGHBORHOOD_MAX}
              value={neighborhood}
              onChange={(e) => setNeighborhood(e.target.value)}
              placeholder="Ex: Salvador - BA"
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
            />
          </div>

          <div className="pt-2 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-lg border border-slate-300 text-xs font-medium text-slate-700 cursor-pointer"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={saving}
              className="px-4 py-2 rounded-lg bg-navy-900 hover:bg-navy-800 disabled:opacity-60 text-white text-xs font-medium cursor-pointer"
            >
              {saving ? 'Salvando...' : 'Salvar oficina'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
