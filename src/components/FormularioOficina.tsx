import { useState, type FormEvent, type ReactNode } from 'react';
import { VALIDATION_LIMITS } from '../types/workshop';
import { Aviso } from './Aviso';

/** Nome e bairro da oficina: o que o cliente vê no link. */
export function FormularioOficina({ nomeInicial = '', bairroInicial = '', onSave, rotuloSalvar, extra }: {
  nomeInicial?: string;
  bairroInicial?: string;
  onSave: (nome: string, bairro: string) => Promise<void>;
  rotuloSalvar: string;
  extra?: ReactNode;
}) {
  const [nome, setNome] = useState(nomeInicial);
  const [bairro, setBairro] = useState(bairroInicial);
  const [salvando, setSalvando] = useState(false);
  const [erro, setErro] = useState<string | null>(null);

  const enviar = async (e: FormEvent) => {
    e.preventDefault();
    setErro(null);
    setSalvando(true);
    try {
      await onSave(nome, bairro);
    } catch (err) {
      setErro(err instanceof Error ? err.message : 'Não foi possível salvar. Tente de novo.');
    } finally {
      setSalvando(false);
    }
  };

  return (
    <form onSubmit={enviar} className="space-y-4">
      {erro && <Aviso tom="recusado" papel="alert">{erro}</Aviso>}
      <label className="rotulo">
        Nome da oficina (o cliente vê no link)
        <input
          className="campo"
          required
          minLength={VALIDATION_LIMITS.WORKSHOP_NAME_MIN}
          maxLength={VALIDATION_LIMITS.WORKSHOP_NAME_MAX}
          value={nome}
          onChange={(e) => setNome(e.target.value)}
        />
      </label>
      <label className="rotulo">
        Bairro e cidade (opcional)
        <input
          className="campo"
          maxLength={VALIDATION_LIMITS.NEIGHBORHOOD_MAX}
          value={bairro}
          onChange={(e) => setBairro(e.target.value)}
        />
      </label>
      <div className="flex flex-wrap items-center justify-end gap-3">
        {extra}
        <button type="submit" className="botao botao-acao" disabled={salvando}>
          {salvando ? 'Salvando...' : rotuloSalvar}
        </button>
      </div>
    </form>
  );
}
