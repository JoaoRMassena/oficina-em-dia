import React from 'react';
import { Trash2, X } from 'lucide-react';
import { Aviso } from './Aviso';
import { Cabecalho } from './ficha/Cabecalho';
import { DadosAtendimento } from './ficha/DadosAtendimento';
import { Historico } from './ficha/Historico';
import { LinhaDoTempo } from './ficha/LinhaDoTempo';
import { LinkCliente } from './ficha/LinkCliente';
import { Orcamento } from './ficha/Orcamento';
import { ProximoPasso } from './ficha/ProximoPasso';
import { useFicha, type WorkshopOrderDetailProps } from './ficha/useFicha';

export const WorkshopOrderDetail: React.FC<WorkshopOrderDetailProps> = (props) => {
  const f = useFicha(props);
  const { feedback, setFeedback, liveStatus, confirmDeleteDraft, setConfirmDeleteDraft, busyAction, handleDeleteDraft, timeline } = f;

  return (
    <main className="mx-auto w-full max-w-6xl px-4 pb-32 pt-3 sm:px-6 lg:pb-16">
      <Cabecalho f={f} />

      {/* no celular o próximo passo vem antes da ordem de serviço */}
      <div className="mt-6 grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_22rem] lg:grid-rows-[auto_1fr]">
        <div className="lg:col-start-2 lg:row-start-1">
          <ProximoPasso f={f} />
        </div>

        <div className="folha min-w-0 space-y-8 p-4 sm:p-7 lg:col-start-1 lg:row-span-2 lg:row-start-1">
          <DadosAtendimento f={f} />
          <Orcamento f={f} />
          <Historico f={f} />
          {liveStatus === 'RASCUNHO' && (
            <div className="flex flex-wrap items-center gap-3 border-t border-linha pt-4">
              {!confirmDeleteDraft ? (
                <button type="button" onClick={() => setConfirmDeleteDraft(true)} className="inline-flex min-h-9 cursor-pointer items-center gap-1.5 font-medium text-recusado">
                  <Trash2 className="h-4 w-4" aria-hidden="true" />
                  Excluir rascunho
                </button>
              ) : (
                <>
                  <button type="button" onClick={handleDeleteDraft} disabled={busyAction === 'deleteOrder'} className="botao botao-perigo">
                    Confirmar exclusão
                  </button>
                  <button type="button" onClick={() => setConfirmDeleteDraft(false)} className="botao">
                    Cancelar
                  </button>
                </>
              )}
            </div>
          )}
        </div>

        <aside className="min-w-0 space-y-8 lg:col-start-2 lg:row-start-2">
          <LinkCliente f={f} />
          <LinhaDoTempo eventos={timeline} />
        </aside>
      </div>

      {feedback && (
        <div className="fixed inset-x-3 bottom-28 z-40 mx-auto max-w-md lg:bottom-6">
          <Aviso tom={feedback.type === 'ok' ? 'aprovado' : 'recusado'} papel={feedback.type === 'ok' ? 'status' : 'alert'}>
            <span className="flex items-start gap-3">
              <span className="min-w-0 break-words">{feedback.text}</span>
              <button type="button" onClick={() => setFeedback(null)} aria-label="Fechar aviso" className="cursor-pointer">
                <X className="h-4 w-4" />
              </button>
            </span>
          </Aviso>
        </div>
      )}
    </main>
  );
};
