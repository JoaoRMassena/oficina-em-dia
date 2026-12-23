import { ItensOrcamento } from '../ItensOrcamento';
import { Aviso } from '../Aviso';
import type { Consulta } from './useConsulta';

export function Servico({ d }: { d: Consulta }) {
  const { consulta, versao, itens, loadError, retry } = d;
  return (
    <section className="folha mt-6 space-y-6 p-4 sm:p-6">
      <div>
        <h2 className="titulo-secao">O que a oficina encontrou</h2>
        <p className="mt-3 break-words text-lg leading-relaxed">
          {consulta.diagnosis || 'A oficina não escreveu um diagnóstico. Os itens abaixo dizem o que será feito.'}
        </p>
        {versao?.notes && <p className="mt-2 break-words text-apoio">Observações da oficina: {versao.notes}</p>}
      </div>
      <div>
        <h2 className="titulo-secao">Serviços e peças do orçamento</h2>
        <div className="mt-3">
          {itens ? (
            <ItensOrcamento itens={itens} />
          ) : loadError ? (
            <Aviso tom="recusado" papel="alert">
              {loadError}
              <button type="button" className="botao mt-3 block" onClick={retry}>Tentar de novo</button>
            </Aviso>
          ) : (
            <p role="status" className="text-apoio">Carregando os itens...</p>
          )}
        </div>
      </div>
    </section>
  );
}
