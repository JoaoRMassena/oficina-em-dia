import type { ReactNode } from 'react';
import { Check, Copy } from 'lucide-react';
import { formatCurrencyBRL, formatDateTimeBR } from '../../types/workshop';
import { Aviso } from '../Aviso';
import { Etiqueta } from '../objetos/Etiqueta';
import type { Ficha } from './useFicha';

/** Um passo por situação, com uma única ação principal. No celular o botão fica preso embaixo. */
export function ProximoPasso({ f }: { f: Ficha }) {
  return (
    <section aria-labelledby="titulo-passo" className="folha border-t-[6px] border-t-petroleo p-4">
      <h2 id="titulo-passo" className="text-sm font-semibold text-apoio">Próximo passo</h2>
      <Passo f={f} />
    </section>
  );
}

function Titulo({ children }: { children: ReactNode }) {
  return <p className="font-display text-3xl font-bold leading-tight">{children}</p>;
}

function Principal({ children, dica }: { children: ReactNode; dica?: string }) {
  return (
    <div className="acao-principal mt-4 [&>button]:w-full">
      {children}
      {dica && <p className="mt-1.5 text-center text-sm text-apoio">{dica}</p>}
    </div>
  );
}

function Publicar({ f }: { f: Ficha }) {
  const { busyAction, draftItems, nextVersionNumber, handlePublishVersion } = f;
  const vazio = draftItems.length === 0;
  return (
    <Principal dica={vazio ? 'Inclua ao menos uma linha no orçamento.' : undefined}>
      <button type="button" className="botao botao-acao" onClick={handlePublishVersion} disabled={busyAction === 'publish' || vazio}>
        {busyAction === 'publish' ? 'Publicando...' : `Publicar orçamento v${nextVersionNumber}`}
      </button>
    </Principal>
  );
}

function Passo({ f }: { f: Ficha }) {
  const {
    busyAction, effectiveConsulta, liveStatus, liveVersion, proposalExpired, currentVersion, now, copied,
    execucaoIniciada, deliveryRecipient, setDeliveryRecipient, deliveryRole, setDeliveryRole, deliveryConfirmed,
    setDeliveryConfirmed, handleCopyLink, handleAdvanceStatus,
  } = f;
  const publicadaEm = currentVersion?.createdAt?.toDate();
  const bloqueado = Boolean(effectiveConsulta?.revokedAt)
    && (liveStatus === 'AGUARDANDO_APROVACAO' || liveStatus === 'RECUSADO');

  if (bloqueado) {
    return (
      <>
        <Titulo>Link revogado</Titulo>
        <p className="mt-1">Para mandar outra proposta, abra um novo atendimento.</p>
      </>
    );
  }

  switch (liveStatus) {
    case 'RASCUNHO':
      return (
        <>
          <Titulo>Publicar o orçamento</Titulo>
          <p className="mt-1">Total até agora: <strong className="tabular-nums">{formatCurrencyBRL(f.draftTotalCents)}</strong></p>
          <Publicar f={f} />
        </>
      );

    case 'AGUARDANDO_APROVACAO':
      return (
        <>
          <Titulo>{proposalExpired ? 'A proposta venceu' : execucaoIniciada ? 'Falta aprovar o aditivo' : 'Esperar o cliente'}</Titulo>
          <p className="mt-1">
            {proposalExpired
              ? 'Esta versão não pode mais ser aprovada. Revise o orçamento e publique outra.'
              : execucaoIniciada
                ? 'O serviço já começou. O item a mais só vale depois que o cliente aprovar.'
                : 'A resposta aparece aqui assim que ele decidir.'}
          </p>
          {publicadaEm && <Etiqueta publicadaEm={publicadaEm} agora={now} oficina={effectiveConsulta?.workshopName} className="mx-auto mt-4" />}
          {proposalExpired ? (
            <Publicar f={f} />
          ) : (
            <Principal>
              <button type="button" className="botao botao-acao" onClick={handleCopyLink}>
                {copied ? <Check className="h-5 w-5" aria-hidden="true" /> : <Copy className="h-5 w-5" aria-hidden="true" />}
                {copied ? 'Link copiado' : 'Copiar link do cliente'}
              </button>
            </Principal>
          )}
        </>
      );

    case 'RECUSADO':
      return (
        <>
          <Titulo>Rever e publicar de novo</Titulo>
          <Aviso tom="recusado" className="mt-2">
            O cliente recusou a versão {liveVersion}.
            {effectiveConsulta?.decisionReason && <span className="block font-normal">“{effectiveConsulta.decisionReason}”</span>}
          </Aviso>
          <Publicar f={f} />
        </>
      );

    case 'APROVADO':
      return (
        <>
          <Titulo>Começar o serviço</Titulo>
          <Aviso tom="aprovado" className="mt-2">
            Versão {effectiveConsulta?.decidedVersion} aprovada em {formatDateTimeBR(effectiveConsulta?.decidedAt)}.
          </Aviso>
          <Principal>
            <button type="button" className="botao botao-acao" onClick={() => handleAdvanceStatus('EM_EXECUCAO')} disabled={busyAction === 'EM_EXECUCAO'}>
              {busyAction === 'EM_EXECUCAO' ? 'Registrando...' : 'Iniciar execução do serviço'}
            </button>
          </Principal>
        </>
      );

    case 'EM_EXECUCAO':
      return (
        <>
          <Titulo>Terminar o serviço</Titulo>
          <p className="mt-1">Apareceu algo a mais? Inclua no orçamento e publique antes de fazer.</p>
          <Principal>
            <button type="button" className="botao botao-acao" onClick={() => handleAdvanceStatus('PRONTO_ENTREGA')} disabled={busyAction === 'PRONTO_ENTREGA'}>
              {busyAction === 'PRONTO_ENTREGA' ? 'Registrando...' : 'Marcar como pronto para entrega'}
            </button>
          </Principal>
        </>
      );

    case 'PRONTO_ENTREGA': {
      const incompleto = !deliveryConfirmed || deliveryRecipient.trim().length < 2;
      return (
        <>
          <Titulo>Entregar o carro</Titulo>
          <div className="mt-3 space-y-3">
            <label className="rotulo">
              Nome de quem retirou o veículo
              <input className="campo" maxLength={80} value={deliveryRecipient} onChange={(e) => setDeliveryRecipient(e.target.value)} />
            </label>
            <label className="rotulo">
              Relação com o proprietário
              <select className="campo" value={deliveryRole} onChange={(e) => setDeliveryRole(e.target.value as 'PROPRIETARIO' | 'REPRESENTANTE')}>
                <option value="PROPRIETARIO">Proprietário</option>
                <option value="REPRESENTANTE">Representante</option>
              </select>
            </label>
            <label className="flex items-start gap-2.5">
              <input type="checkbox" className="mt-1 h-5 w-5 accent-petroleo" checked={deliveryConfirmed} onChange={(e) => setDeliveryConfirmed(e.target.checked)} />
              <span>Conferi a retirada e registrei a confirmação de quem recebeu o veículo.</span>
            </label>
          </div>
          <Principal dica={incompleto ? 'Informe quem retirou e marque a conferência.' : undefined}>
            <button type="button" className="botao botao-acao" onClick={() => handleAdvanceStatus('ENTREGUE')} disabled={busyAction === 'ENTREGUE' || incompleto}>
              {busyAction === 'ENTREGUE' ? 'Registrando...' : 'Registrar entrega do veículo'}
            </button>
          </Principal>
        </>
      );
    }

    case 'ENTREGUE':
      return <Entregue f={f} />;
  }
}

function Entregue({ f }: { f: Ficha }) {
  const { busyAction, deliveryCorrection, setDeliveryCorrection, deliveryReopen, setDeliveryReopen, handleDeliveryCorrection } = f;
  return (
    <>
      <Titulo>Veículo entregue</Titulo>
      <p className="mt-1">Nada pendente. O registro fica no histórico.</p>
      <details className="mt-3">
        <summary className="elo min-h-9">Corrigir o registro de entrega</summary>
        <div className="mt-3 space-y-3">
          <label className="rotulo">
            Corrigir informação do registro de entrega
            <textarea className="campo" rows={2} maxLength={180} value={deliveryCorrection} onChange={(e) => setDeliveryCorrection(e.target.value)} placeholder="Descreva o dado corrigido e o motivo." />
          </label>
          <label className="flex items-start gap-2.5">
            <input type="checkbox" className="mt-1 h-5 w-5 accent-petroleo" checked={deliveryReopen} onChange={(e) => setDeliveryReopen(e.target.checked)} />
            <span>A entrega foi registrada por engano. Voltar a Pronto para entrega e aguardar a retirada real.</span>
          </label>
          <button type="button" className="botao w-full" disabled={busyAction === 'correction' || deliveryCorrection.trim().length < 5} onClick={handleDeliveryCorrection}>
            {busyAction === 'correction' ? 'Registrando...' : deliveryReopen ? 'Desfazer entrega e registrar motivo' : 'Adicionar retificação ao histórico'}
          </button>
        </div>
      </details>
    </>
  );
}
