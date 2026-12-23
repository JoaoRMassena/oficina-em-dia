import type { Timestamp } from 'firebase/firestore';

// Constantes e padrões sincronizados com firebase-blueprint.json e firestore.rules
export const VALIDATION_LIMITS = {
  WORKSHOP_NAME_MIN: 2,
  WORKSHOP_NAME_MAX: 80,
  NEIGHBORHOOD_MAX: 60,
  CLIENT_NAME_MIN: 2,
  CLIENT_NAME_MAX: 80,
  CLIENT_CONTACT_MIN: 4,
  CLIENT_CONTACT_MAX: 60,
  VEHICLE_MODEL_MIN: 2,
  VEHICLE_MODEL_MAX: 80,
  VEHICLE_PLATE_MIN: 4,
  VEHICLE_PLATE_MAX: 12,
  VEHICLE_PLATE_REGEX: /^[A-Z0-9-]{4,12}$/,
  VEHICLE_YEAR_MIN: 1950,
  VEHICLE_YEAR_MAX: 2035,
  REPORTED_ISSUE_MIN: 3,
  REPORTED_ISSUE_MAX: 1000,
  DIAGNOSIS_MAX: 1500,
  NOTES_MAX: 1000,
  REASON_MAX: 500,
  ITEM_DESC_MIN: 1,
  ITEM_DESC_MAX: 200,
  MAX_ITEMS_PER_VERSION: 30,
  TOKEN_MIN: 24,
  TOKEN_MAX: 64,
  TOKEN_REGEX: /^[a-zA-Z0-9_-]{24,64}$/,
} as const;

export type OrderStatus =
  | 'RASCUNHO'
  | 'AGUARDANDO_APROVACAO'
  | 'APROVADO'
  | 'RECUSADO'
  | 'EM_EXECUCAO'
  | 'PRONTO_ENTREGA'
  | 'ENTREGUE';

export type PublicStatus = Exclude<OrderStatus, 'RASCUNHO'>;

export type ItemKind = 'PECA' | 'SERVICO';

export type DecisionValue = 'APROVADO' | 'RECUSADO';

export type TimelineEventType =
  | 'ATENDIMENTO_CRIADO'
  | 'ORCAMENTO_PUBLICADO'
  | 'CLIENTE_APROVOU'
  | 'CLIENTE_RECUSOU'
  | 'EXECUCAO_INICIADA'
  | 'PRONTO_ENTREGA'
  | 'VEICULO_ENTREGUE'
  | 'ENTREGA_RETIFICADA';

export type ActorRole = 'OFICINA' | 'CLIENTE';

export interface WorkshopProfile {
  ownerUid: string;
  workshopName: string;
  neighborhood: string;
  updatedAt?: Timestamp | null;
}

export interface ServiceOrder {
  id: string;
  ownerUid: string;
  workshopName: string;
  clientName: string;
  clientContact: string;
  vehicleModel: string;
  vehiclePlate: string;
  vehicleYear: number;
  reportedIssue: string;
  diagnosis: string;
  publicToken: string;
  status: OrderStatus;
  currentVersion: number;
  createdAt?: Timestamp | null;
  updatedAt?: Timestamp | null;
}

export interface DraftBudgetItem {
  id: string;
  ownerUid: string;
  kind: ItemKind;
  description: string;
  quantity: number;
  unitPriceCents: number;
  totalCents: number;
  sortOrder: number;
  updatedAt?: Timestamp | null;
}

export interface PublicConsulta {
  token: string;
  orderId: string;
  ownerUid: string;
  workshopName: string;
  clientName: string;
  vehicleModel: string;
  vehiclePlate: string;
  vehicleYear: number;
  diagnosis: string;
  status: PublicStatus;
  currentVersion: number;
  currentTotalCents: number;
  decidedVersion: number;
  decisionReason: string;
  decidedAt?: Timestamp | null;
  revokedAt?: Timestamp | null;
  createdAt?: Timestamp | null;
  updatedAt?: Timestamp | null;
}

export interface BudgetVersion {
  id: string;
  versionNumber: number;
  ownerUid: string;
  notes: string;
  totalCents: number;
  itemCount: number;
  createdAt?: Timestamp | null;
}

export interface BudgetVersionItem {
  id: string;
  versionNumber: number;
  ownerUid: string;
  kind: ItemKind;
  description: string;
  quantity: number;
  unitPriceCents: number;
  totalCents: number;
  sortOrder: number;
}

export interface VersionDecision {
  id: string;
  versionNumber: number;
  decision: DecisionValue;
  reason: string;
  createdAt?: Timestamp | null;
}

export interface TimelineEvent {
  id: string;
  type: TimelineEventType;
  versionNumber: number;
  actorRole: ActorRole;
  description: string;
  createdAt?: Timestamp | null;
}

export interface MergedWorkshopOrder {
  order: ServiceOrder;
  consulta: PublicConsulta | null;
  liveStatus: OrderStatus;
  liveVersion: number;
}

export const STATUS_LABELS: Record<OrderStatus, string> = {
  RASCUNHO: 'Rascunho',
  AGUARDANDO_APROVACAO: 'Aguardando aprovação',
  APROVADO: 'Aprovado pelo cliente',
  RECUSADO: 'Recusado pelo cliente',
  EM_EXECUCAO: 'Em execução',
  PRONTO_ENTREGA: 'Pronto para entrega',
  ENTREGUE: 'Entregue',
};

export const STATUS_SHORT_LABELS: Record<OrderStatus, string> = {
  RASCUNHO: 'Rascunho',
  AGUARDANDO_APROVACAO: 'Aguardando',
  APROVADO: 'Aprovado',
  RECUSADO: 'Recusado',
  EM_EXECUCAO: 'Em execução',
  PRONTO_ENTREGA: 'Pronto',
  ENTREGUE: 'Entregue',
};

export const STATUS_TEXT_COLOR: Record<OrderStatus, string> = {
  RASCUNHO: 'text-slate-600',
  AGUARDANDO_APROVACAO: 'text-amber-700',
  APROVADO: 'text-emerald-700',
  RECUSADO: 'text-red-700',
  EM_EXECUCAO: 'text-blue-700',
  PRONTO_ENTREGA: 'text-indigo-700',
  ENTREGUE: 'text-slate-700',
};

export const STATUS_DOT_COLOR: Record<OrderStatus, string> = {
  RASCUNHO: 'bg-slate-400',
  AGUARDANDO_APROVACAO: 'bg-amber-500',
  APROVADO: 'bg-emerald-600',
  RECUSADO: 'bg-red-600',
  EM_EXECUCAO: 'bg-blue-600',
  PRONTO_ENTREGA: 'bg-indigo-600',
  ENTREGUE: 'bg-slate-600',
};

export function formatCurrencyBRL(cents: number): string {
  const safeCents = Number.isFinite(cents) ? cents : 0;
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(safeCents / 100);
}

export function formatDateTimeBR(timestamp?: Timestamp | null): string {
  if (!timestamp) return 'Agora';
  try {
    const date = timestamp.toDate();
    return new Intl.DateTimeFormat('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(date);
  } catch {
    return '—';
  }
}

export function normalizePlate(plate: string): string {
  return plate.trim().toUpperCase().replace(/[^A-Z0-9-]/g, '').slice(0, VALIDATION_LIMITS.VEHICLE_PLATE_MAX);
}

export function computeItemTotalCents(quantity: number, unitPriceCents: number): number {
  if (!Number.isFinite(quantity) || !Number.isFinite(unitPriceCents)) return 0;
  return Math.max(0, Math.round(quantity * unitPriceCents));
}

export function generateSecureToken(length = 32): string {
  const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789_-';
  const bytes = new Uint8Array(length);
  crypto.getRandomValues(bytes);
  let result = '';
  for (let i = 0; i < length; i++) {
    result += alphabet[bytes[i] % alphabet.length];
  }
  return result;
}

export function generateDocId(prefix = 'id'): string {
  return `${prefix}_${generateSecureToken(16)}`;
}
