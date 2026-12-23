import { formatCurrencyBRL, formatDateTimeBR, VALIDATION_LIMITS } from '../../types/workshop';
import { Aviso } from '../Aviso';
import type { Consulta } from './useConsulta';

export function Decisao({ d }: { d: Consulta }) {
  const { consulta, podeResponder, pendingDecision, setPendingDecision } = d;

  if (podeResponder) {
    return (
      <section id="resposta" aria-labelledby="titulo-resposta" className="mt-6 scroll-mt-4">
        <h2 id="titulo-resposta" className="text-3xl font-bold">Sua resposta</h2>
        <p className="mt-1">
          Total de <strong className="tabular-nums">{formatCurrencyBRL(consulta.currentTotalCents)}</strong>. Você ainda
          confirma no próximo passo.
        </p>
        {pendingDecision ? (
          <Confirmacao d={d} />
        ) : (
          // as duas respostas têm o mesmo tamanho
          <div className="mt-3 grid grid-cols-2 gap-3 [&>button]:min-h-14 [&>button]:text-lg">
            <button type="button" className="botao botao-acao" onClick={() => setPendingDecision('APROVADO')}>
              Aprovar
            </button>
            <button type="button" className="botao botao-perigo" onClick={() => setPendingDecision('RECUSADO')}>
              Recusar
            </button>
          </div>
        )}
      </section>
    );
  }

  if (consulta.status === 'RECUSADO') {
    return (
      <Aviso tom="recusado" papel="status" className="mt-6">
        Você recusou a versão {consulta.currentVersion} em {formatDateTimeBR(consulta.decidedAt)}.
        {consulta.decisionReason && <span className="block font-normal">Seu motivo: “{consulta.decisionReason}”</span>}
      </Aviso>
    );
  }

  if (consulta.status === 'AGUARDANDO_APROVACAO') {
    return d.vencida ? (
      <Aviso tom="aguardando" papel="status" className="mt-6">
        Não dá mais para aprovar nem recusar esta versão: o prazo de 7 dias passou.
      </Aviso>
    ) : null;
  }

  return (
    <Aviso tom="aprovado" papel="status" className="mt-6">
      Você aprovou a versão {consulta.decidedVersion} em {formatDateTimeBR(consulta.decidedAt)}.
      <span className="block font-normal">A resposta fica registrada e não pode ser alterada.</span>
    </Aviso>
  );
}

function Confirmacao({ d }: { d: Consulta }) {
  const {
    consulta, pendingDecision, setPendingDecision, rejectionReason, setRejectionReason, submitting, actionError, confirmar,
  } = d;
  const aprovando = pendingDecision === 'APROVADO';

  return (
    <div className={`folha mt-3 border-2 p-4 ${aprovando ? 'border-petroleo' : 'border-recusado'}`}>
      {actionError && <Aviso tom="recusado" papel="alert" className="mb-3">{actionError}</Aviso>}
      <p className="font-display text-2xl font-bold leading-tight">
        {aprovando ? `Aprovar por ${formatCurrencyBRL(consulta.currentTotalCents)}?` : 'Recusar este orçamento?'}
      </p>
      <p className="mt-1">
        {aprovando
          ? 'Você autoriza a oficina a fazer os itens acima. Depois de confirmar, não dá para voltar atrás nesta versão.'
          : 'A oficina é avisada e pode mandar outra proposta neste mesmo link.'}
      </p>
      {!aprovando && (
        <label className="rotulo mt-3">
          Quer dizer o motivo? (opcional)
          <textarea
            className="campo"
            rows={2}
            maxLength={VALIDATION_LIMITS.REASON_MAX}
            value={rejectionReason}
            onChange={(e) => setRejectionReason(e.target.value)}
            placeholder="Ex: quero ver outra opção de peça"
          />
        </label>
      )}
      <div className="mt-4 grid grid-cols-2 gap-3">
        <button
          type="button"
          className="botao"
          disabled={submitting}
          onClick={() => {
            setPendingDecision(null);
            setRejectionReason('');
          }}
        >
          Voltar
        </button>
        <button type="button" className={`botao ${aprovando ? 'botao-acao' : 'botao-perigo'}`} disabled={submitting} onClick={confirmar}>
          {submitting ? 'Registrando...' : aprovando ? 'Confirmar aprovação' : 'Confirmar recusa'}
        </button>
      </div>
    </div>
  );
}
