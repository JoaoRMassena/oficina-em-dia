import React, { useState } from 'react';
import { normalizePlate, VALIDATION_LIMITS } from '../types/workshop';
import type { CreateOrderInput } from '../services/workshopService';
import { Aviso } from './Aviso';
import { Janela } from './Janela';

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
    <Janela titulo="Novo atendimento" subtitulo={workshopName} onClose={onClose}>
      <form onSubmit={handleSubmit} className="p-5">
        {error && <Aviso tom="recusado" papel="alert" className="mb-4">{error}</Aviso>}
        <div className="grid gap-4 sm:grid-cols-6">
          <label className="rotulo sm:col-span-3">
            Nome do cliente
            <input className="campo" required maxLength={VALIDATION_LIMITS.CLIENT_NAME_MAX} value={clientName} onChange={(e) => setClientName(e.target.value)} placeholder="Ex: Marcos Vinícius Santana" />
          </label>
          <label className="rotulo sm:col-span-3">
            WhatsApp ou contato (só a oficina vê)
            <input className="campo" required maxLength={VALIDATION_LIMITS.CLIENT_CONTACT_MAX} value={clientContact} onChange={(e) => setClientContact(e.target.value)} placeholder="Ex: (71) 99123-4567" />
          </label>
          <label className="rotulo sm:col-span-3">
            Veículo (marca e modelo)
            <input className="campo" required maxLength={VALIDATION_LIMITS.VEHICLE_MODEL_MAX} value={vehicleModel} onChange={(e) => setVehicleModel(e.target.value)} placeholder="Ex: Hyundai HB20 1.6 Vision" />
          </label>
          <label className="rotulo sm:col-span-2">
            Placa
            <input className="campo uppercase" required maxLength={VALIDATION_LIMITS.VEHICLE_PLATE_MAX} value={vehiclePlate} onChange={(e) => setVehiclePlate(normalizePlate(e.target.value))} placeholder="Ex: RCZ-4B19" />
          </label>
          <label className="rotulo sm:col-span-1">
            Ano
            <input type="number" className="campo tabular-nums" required min={VALIDATION_LIMITS.VEHICLE_YEAR_MIN} max={VALIDATION_LIMITS.VEHICLE_YEAR_MAX} value={vehicleYear} onChange={(e) => setVehicleYear(Number(e.target.value))} />
          </label>
          <label className="rotulo sm:col-span-6">
            Relato do cliente
            <textarea className="campo" required rows={2} maxLength={VALIDATION_LIMITS.REPORTED_ISSUE_MAX} value={reportedIssue} onChange={(e) => setReportedIssue(e.target.value)} placeholder="Ex: Barulho metálico ao frear na ladeira e pedal vibrando." />
          </label>
          <label className="rotulo sm:col-span-6">
            Diagnóstico técnico inicial (opcional)
            <textarea className="campo" rows={3} maxLength={VALIDATION_LIMITS.DIAGNOSIS_MAX} value={diagnosis} onChange={(e) => setDiagnosis(e.target.value)} placeholder="Ex: Pastilhas dianteiras no fim e discos empenados." />
          </label>
        </div>
        <div className="mt-5 flex flex-wrap justify-end gap-3 border-t border-linha pt-4">
          <button type="button" className="botao" onClick={onClose}>
            Cancelar
          </button>
          <button type="submit" className="botao botao-acao" disabled={saving}>
            {saving ? 'Criando...' : 'Criar atendimento e montar orçamento'}
          </button>
        </div>
      </form>
    </Janela>
  );
};
