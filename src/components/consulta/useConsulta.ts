import { useEffect, useRef, useState } from 'react';
import { podeDecidir } from '../../domain/decisao';
import { isExpired } from '../../domain/proposalPolicy';
import { criarTrava } from '../../domain/trava';
import { fetchVersionItems, submitClientDecision, subscribePublicConsulta } from '../../services/workshopService';
import type {
  BudgetVersion,
  BudgetVersionItem,
  DecisionValue,
  PublicConsulta,
  TimelineEvent,
  VersionDecision,
} from '../../types/workshop';
import { useAgora } from '../useAgora';

export function useConsulta(token: string) {
  const [consulta, setConsulta] = useState<PublicConsulta | null>(null);
  const [versions, setVersions] = useState<BudgetVersion[]>([]);
  const [decisions, setDecisions] = useState<Record<number, VersionDecision>>({});
  const [timeline, setTimeline] = useState<TimelineEvent[]>([]);
  const [versionItemsMap, setVersionItemsMap] = useState<Record<number, BudgetVersionItem[]>>({});
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  // Fluxo de confirmação antes de gravar
  const [pendingDecision, setPendingDecision] = useState<DecisionValue | null>(null);
  const [rejectionReason, setRejectionReason] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const now = useAgora();
  const travar = useRef(criarTrava()).current;

  useEffect(() => {
    setLoading(true);
    setNotFound(false);
    setPendingDecision(null);
    setRejectionReason('');
    setActionError(null);

    const unsub = subscribePublicConsulta(token, {
      onConsulta: (data) => {
        setConsulta(data);
        setLoading(false);
        if (data) setNotFound(false);
      },
      onVersions: setVersions,
      onDecisions: setDecisions,
      onTimeline: setTimeline,
      onMissingOrInvalid: () => {
        setLoading(false);
        setNotFound(true);
      },
    });

    return () => unsub();
  }, [token]);

  useEffect(() => {
    let active = true;
    for (const v of versions) {
      if (!versionItemsMap[v.versionNumber]) {
        fetchVersionItems(token, v.versionNumber).then(
          (items) => {
            if (active) setVersionItemsMap((prev) => ({ ...prev, [v.versionNumber]: items }));
          },
          (err: Error) => {
            if (active) setLoadError(err.message);
          },
        );
      }
    }
    return () => {
      active = false;
    };
  }, [versions, token, versionItemsMap]);

  const confirmar = () =>
    travar('decidir', async () => {
      if (!consulta || !pendingDecision) return;
      setSubmitting(true);
      setActionError(null);
      try {
        await submitClientDecision({
          token: consulta.token,
          currentVersion: consulta.currentVersion,
          decision: pendingDecision,
          reason: rejectionReason,
        });
        setPendingDecision(null);
        setRejectionReason('');
      } catch (err) {
        setActionError(err instanceof Error ? err.message : 'Não foi possível registrar a sua decisão. Tente de novo.');
      } finally {
        setSubmitting(false);
      }
    });

  const versao = versions.find((v) => v.versionNumber === consulta?.currentVersion);
  const vencida = isExpired(versao?.createdAt, now);
  const itens = consulta ? versionItemsMap[consulta.currentVersion] : undefined;
  const podeResponder = consulta
    ? podeDecidir({
        status: consulta.status,
        temVersao: Boolean(versao),
        itensCarregados: Boolean(itens),
        vencida,
        jaDecidiu: Boolean(decisions[consulta.currentVersion]),
      })
    : false;

  return {
    consulta, loading, notFound, decisions, timeline, versionItemsMap, versao, vencida, itens, podeResponder, now,
    anteriores: versions.filter((v) => v.versionNumber !== consulta?.currentVersion),
    execucaoIniciada: timeline.some((e) => e.type === 'EXECUCAO_INICIADA'),
    pendingDecision, setPendingDecision, rejectionReason, setRejectionReason, submitting, actionError, loadError,
    confirmar,
  };
}

export type Consulta = Omit<ReturnType<typeof useConsulta>, 'consulta'> & { consulta: PublicConsulta };
