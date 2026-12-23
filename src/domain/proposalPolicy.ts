import type { PublicStatus } from '../types/workshop';

export const proposalValidityDays = 7;
const dayMs = 24 * 60 * 60 * 1000;

type DateLike = Date | { toDate(): Date } | null | undefined;

export function expiresAt(publishedAt: DateLike): Date | null {
  if (!publishedAt) return null;
  const publication = publishedAt instanceof Date ? publishedAt : publishedAt.toDate();
  if (!Number.isFinite(publication.getTime())) return null;
  return new Date(publication.getTime() + proposalValidityDays * dayMs);
}

export function isExpired(publishedAt: DateLike, now = new Date()): boolean {
  const expiry = expiresAt(publishedAt);
  return expiry !== null && now.getTime() >= expiry.getTime();
}

export function canPublishNextVersion(status: PublicStatus, expired: boolean): boolean {
  return status === 'RECUSADO'
    || (status === 'AGUARDANDO_APROVACAO' && expired)
    || status === 'EM_EXECUCAO';
}
