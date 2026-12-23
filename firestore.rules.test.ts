/**
 * Especificação de testes das regras de segurança do Oficina em Dia.
 * Valida estruturalmente os 12 vetores de ataque ("Dirty Dozen") descritos em security_spec.md
 * contra as regras declaradas em firestore.rules.
 */

export interface DirtyDozenCase {
  id: number;
  name: string;
  operation: 'get' | 'list' | 'create' | 'update' | 'delete';
  path: string;
  expectedOutcome: 'PERMISSION_DENIED';
  enforcedBy: string;
}

export const DIRTY_DOZEN_CASES: DirtyDozenCase[] = [
  {
    id: 1,
    name: 'Listagem anônima de consultas',
    operation: 'list',
    path: '/consultas',
    expectedOutcome: 'PERMISSION_DENIED',
    enforcedBy: 'isSignedIn() && isEmailVerified() && existing().ownerUid == request.auth.uid',
  },
  {
    id: 2,
    name: 'Token curto ou adivinhável na consulta pública',
    operation: 'get',
    path: '/consultas/12345',
    expectedOutcome: 'PERMISSION_DENIED',
    enforcedBy: 'isValidToken(token) exige size >= 24 && size <= 64',
  },
  {
    id: 3,
    name: 'Leitura de atendimento privado por outro mecânico',
    operation: 'get',
    path: '/serviceOrders/ord_01',
    expectedOutcome: 'PERMISSION_DENIED',
    enforcedBy: 'existing().ownerUid == request.auth.uid',
  },
  {
    id: 4,
    name: 'Identity spoofing na criação de atendimento',
    operation: 'create',
    path: '/serviceOrders/ord_spoof',
    expectedOutcome: 'PERMISSION_DENIED',
    enforcedBy: 'incoming().ownerUid == request.auth.uid',
  },
  {
    id: 5,
    name: 'Shadow Update com campo extra na decisão pública',
    operation: 'update',
    path: '/consultas/tok_abcdefghijklmnopqrstuvwx',
    expectedOutcome: 'PERMISSION_DENIED',
    enforcedBy: "isValidPublicConsulta(incoming()) && affectedKeys().hasOnly(['status', 'decidedVersion', 'decisionReason', 'decidedAt', 'updatedAt'])",
  },
  {
    id: 6,
    name: 'Adulteração de total pelo cliente',
    operation: 'update',
    path: '/consultas/tok_abcdefghijklmnopqrstuvwx',
    expectedOutcome: 'PERMISSION_DENIED',
    enforcedBy: 'affectedKeys().hasOnly(...) bloqueia currentTotalCents',
  },
  {
    id: 7,
    name: 'Adulteração de status operacional pelo cliente',
    operation: 'update',
    path: '/consultas/tok_abcdefghijklmnopqrstuvwx',
    expectedOutcome: 'PERMISSION_DENIED',
    enforcedBy: "incoming().status in ['APROVADO', 'RECUSADO']",
  },
  {
    id: 8,
    name: 'Segunda decisão na mesma versão',
    operation: 'update',
    path: '/consultas/tok_abcdefghijklmnopqrstuvwx',
    expectedOutcome: 'PERMISSION_DENIED',
    enforcedBy: "existing().status == 'AGUARDANDO_APROVACAO' + decisions allow update, delete: if false",
  },
  {
    id: 9,
    name: 'Aprovação retroativa de versão anterior (v1 quando v2 está vigente)',
    operation: 'create',
    path: '/consultas/tok_abcdefghijklmnopqrstuvwx/decisions/1',
    expectedOutcome: 'PERMISSION_DENIED',
    enforcedBy: 'versionId == string(consulta.currentVersion) && incoming().versionNumber == consulta.currentVersion',
  },
  {
    id: 10,
    name: 'Iniciar execução sem aprovação vigente',
    operation: 'update',
    path: '/consultas/tok_abcdefghijklmnopqrstuvwx',
    expectedOutcome: 'PERMISSION_DENIED',
    enforcedBy: "existing().status == 'APROVADO' && existing().decidedVersion == existing().currentVersion && decisions/{v}.decision == 'APROVADO'",
  },
  {
    id: 11,
    name: 'Edição retroativa de versão publicada',
    operation: 'update',
    path: '/consultas/tok_abcdefghijklmnopqrstuvwx/versions/1',
    expectedOutcome: 'PERMISSION_DENIED',
    enforcedBy: 'allow update, delete: if false',
  },
  {
    id: 12,
    name: 'Alteração de orçamento ou etapa após estado terminal ENTREGUE',
    operation: 'update',
    path: '/consultas/tok_abcdefghijklmnopqrstuvwx',
    expectedOutcome: 'PERMISSION_DENIED',
    enforcedBy: "o ramo operacional exige existing().status != 'ENTREGUE'; somente a revogação do link e um novo evento de retificação são permitidos",
  },
];
