import { useEffect, useState } from 'react';
import { fetchVersionItems, subscribeDraftItems, subscribePublicConsulta } from '../../services/workshopService';
import type {
  BudgetVersion,
  BudgetVersionItem,
  DraftBudgetItem,
  PublicConsulta,
  ServiceOrder,
  TimelineEvent,
  VersionDecision,
} from '../../types/workshop';

/** Assinaturas da ficha: rascunho, consulta pública, versões, decisões e linha do tempo. */
export function useFichaDados(order: ServiceOrder, propConsulta: PublicConsulta | null) {
  const [draftItems, setDraftItems] = useState<DraftBudgetItem[]>([]);
  const [liveConsulta, setLiveConsulta] = useState<PublicConsulta | null>(propConsulta);
  const [versions, setVersions] = useState<BudgetVersion[]>([]);
  const [decisions, setDecisions] = useState<Record<number, VersionDecision>>({});
  const [timeline, setTimeline] = useState<TimelineEvent[]>([]);
  const [versionItemsMap, setVersionItemsMap] = useState<Record<number, BudgetVersionItem[]>>({});
  const [expandedVersion, setExpandedVersion] = useState<number | null>(null);

  useEffect(() => {
    setLiveConsulta(propConsulta);
  }, [propConsulta]);

  useEffect(() => {
    const unsubDrafts = subscribeDraftItems(order.id, order.ownerUid, setDraftItems);
    return () => unsubDrafts();
  }, [order.id, order.ownerUid]);

  useEffect(() => {
    if (!propConsulta && order.currentVersion === 0) {
      return;
    }
    const unsub = subscribePublicConsulta(order.publicToken, {
      onConsulta: (c) => setLiveConsulta(c),
      onVersions: (vs) => {
        setVersions(vs);
        if (vs.length > 0) {
        }
      },
      onDecisions: setDecisions,
      onTimeline: setTimeline,
    });
    return () => unsub();
  }, [order.publicToken, order.currentVersion, propConsulta]);

  useEffect(() => {
    let active = true;
    for (const v of versions) {
      if (!versionItemsMap[v.versionNumber]) {
        fetchVersionItems(order.publicToken, v.versionNumber).then(
          (items) => {
            if (active) setVersionItemsMap((prev) => ({ ...prev, [v.versionNumber]: items }));
          },
          // o serviço já registrou o erro; a versão fica sem itens até a próxima leitura
          () => {},
        );
      }
    }
    return () => {
      active = false;
    };
  }, [versions, order.publicToken, versionItemsMap]);

  return {
    draftItems, liveConsulta, versions, decisions, timeline, versionItemsMap, expandedVersion, setExpandedVersion,
  };
}
