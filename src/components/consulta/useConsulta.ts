import { useEffect, useState } from 'react';
import { fetchVersionItems, submitClientDecision, subscribePublicConsulta } from '../../services/workshopService';
import type {
  BudgetVersion,
  BudgetVersionItem,
  DecisionValue,
  PublicConsulta,
  TimelineEvent,
  VersionDecision,
} from '../../types/workshop';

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
  const [showOldVersions, setShowOldVersions] = useState(false);
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), 60_000);
    return () => window.clearInterval(timer);
  }, []);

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
        void fetchVersionItems(token, v.versionNumber).then((items) => {
          if (active) {
            setVersionItemsMap((prev) => ({ ...prev, [v.versionNumber]: items }));
          }
        });
      }
    }
    return () => {
      active = false;
    };
  }, [versions, token, versionItemsMap]);

  const handleConfirmDecision = async () => {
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
      setActionError(
        err instanceof Error
          ? err.message
          : 'Não foi possível registrar a sua decisão. Tente novamente.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return {
    consulta, setConsulta, versions, setVersions, decisions, setDecisions, timeline, setTimeline, versionItemsMap, setVersionItemsMap, loading, setLoading, notFound, setNotFound, pendingDecision, setPendingDecision, rejectionReason, setRejectionReason, submitting, setSubmitting, actionError, setActionError, showOldVersions, setShowOldVersions, now, setNow, handleConfirmDecision,
  };
}
