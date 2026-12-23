import { expiresAt, isExpired } from '../../domain/proposalPolicy';
import type { PublicConsulta } from '../../types/workshop';
import { getStepIndex } from './etapas';
import type { useConsulta } from './useConsulta';

export function derivarDados(estado: ReturnType<typeof useConsulta>, consulta: PublicConsulta) {
  const { versions, decisions, versionItemsMap, now } = estado;
  const currentVersionObj = versions.find((v) => v.versionNumber === consulta.currentVersion);
  const expiry = expiresAt(currentVersionObj?.createdAt);
  const proposalExpired = isExpired(currentVersionObj?.createdAt, now);
  const currentItems = versionItemsMap[consulta.currentVersion] ?? [];
  const previousVersions = versions.filter((v) => v.versionNumber !== consulta.currentVersion);
  const currentDecision = decisions[consulta.currentVersion];
  const isWaitingDecision =
    consulta.status === 'AGUARDANDO_APROVACAO'
    && Boolean(currentVersionObj)
    && !proposalExpired
    && !currentDecision;
  const activeStep = getStepIndex(consulta.status);

  return { ...estado, consulta, currentVersionObj, expiry, proposalExpired, currentItems, previousVersions, currentDecision, isWaitingDecision, activeStep };
}

export type Dados = ReturnType<typeof derivarDados>;
