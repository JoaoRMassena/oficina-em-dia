import React, { useState } from 'react';
import { X } from 'lucide-react';
import { normalizePlate, VALIDATION_LIMITS } from '../types/workshop';
import type { CreateOrderInput } from '../services/workshopService';

interface NewOrderModalProps {
  workshopName: string;
  onClose: () => void;
  onCreate: (input: CreateOrderInput) => Promise<void>;
}

export const NewOrderModal: React.FC<NewOrderModalProps> = ({
  workshopName,
  onClose,
  onCreate,
}) => {
  const [clientName, setClientName] = useState('');
  const [clientContact, setClientContact] = useState('');
  const [vehicleModel, setVehicleModel] = useState('');
  const [vehiclePlate, setVehiclePlate] = useState('');
  const [vehicleYear, setVehicleYear] = useState(2020);
  const [reportedIssue, setReportedIssue] = useState('');
  const [diagnosis, setDiagnosis] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSaving(true);
    try {
      await onCreate({
        clientName,
        clientContact,
        vehicleModel,
        vehiclePlate: normalizePlate(vehiclePlate),
        vehicleYear: Number(vehicleYear),
        reportedIssue,
        diagnosis,
      });
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao salvar atendimento.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-navy-950/60 flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white border border-slate-200 rounded-xl w-full max-w-2xl my-8 overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
          <div>
            <h2 className="text-lg font-semibold text-navy-900">Novo atendimento</h2>
            <p className="text-xs text-slate-500">{workshopName}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar"
            className="p-2 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          {error && (
            <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-sm text-red-800">
              {error}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1.5">
                Nome do cliente *
              </label>
              <input
                type="text"
                required
                maxLength={VALIDATION_LIMITS.CLIENT_NAME_MAX}
                value={clientName}
                onChange={(e) => setClientName(e.target.value)}
                placeholder="Ex: Marcos Vinícius Santana"
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1.5">
                WhatsApp / Contato (privado da oficina) *
              </label>
              <input
                type="text"
                required
                maxLength={VALIDATION_LIMITS.CLIENT_CONTACT_MAX}
                value={clientContact}
                onChange={(e) => setClientContact(e.target.value)}
                placeholder="Ex: (71) 99123-4567"
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-6 gap-4">
            <div className="sm:col-span-3">
              <label className="block text-xs font-medium text-slate-700 mb-1.5">
                Veículo (marca e modelo) *
              </label>
              <input
                type="text"
                required
                maxLength={VALIDATION_LIMITS.VEHICLE_MODEL_MAX}
                value={vehicleModel}
                onChange={(e) => setVehicleModel(e.target.value)}
                placeholder="Ex: Hyundai HB20 1.6 Vision"
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-slate-700 mb-1.5">Placa *</label>
              <input
                type="text"
                required
                maxLength={VALIDATION_LIMITS.VEHICLE_PLATE_MAX}
                value={vehiclePlate}
                onChange={(e) => setVehiclePlate(normalizePlate(e.target.value))}
                placeholder="Ex: RCZ-4B19"
                className="w-full px-3 py-2 text-sm font-mono uppercase border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
            </div>

            <div className="sm:col-span-1">
              <label className="block text-xs font-medium text-slate-700 mb-1.5">Ano *</label>
              <input
                type="number"
                required
                min={VALIDATION_LIMITS.VEHICLE_YEAR_MIN}
                max={VALIDATION_LIMITS.VEHICLE_YEAR_MAX}
                value={vehicleYear}
                onChange={(e) => setVehicleYear(Number(e.target.value))}
                className="w-full px-3 py-2 text-sm font-mono tabular-nums border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1.5">
              Relato do cliente *
            </label>
            <textarea
              required
              rows={2}
              maxLength={VALIDATION_LIMITS.REPORTED_ISSUE_MAX}
              value={reportedIssue}
              onChange={(e) => setReportedIssue(e.target.value)}
              placeholder="Ex: Barulho metálico ao frear na ladeira e pedal vibrando."
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1.5">
              Diagnóstico técnico inicial
            </label>
            <textarea
              rows={3}
              maxLength={VALIDATION_LIMITS.DIAGNOSIS_MAX}
              value={diagnosis}
              onChange={(e) => setDiagnosis(e.target.value)}
              placeholder="Ex: Pastilhas dianteiras no fim da vida útil e discos empenados; necessário retífica ou troca do conjunto."
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
            />
          </div>

          <div className="pt-2 flex items-center justify-end gap-3 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-lg border border-slate-300 text-sm font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={saving}
              className="px-5 py-2 rounded-lg bg-navy-900 hover:bg-navy-800 disabled:opacity-60 text-white text-sm font-medium cursor-pointer"
            >
              {saving ? 'Criando...' : 'Criar atendimento e montar orçamento'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
