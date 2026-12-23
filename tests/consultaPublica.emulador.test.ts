import assert from 'node:assert/strict';
import test, { after, before } from 'node:test';
import { initializeTestEnvironment, type RulesTestEnvironment } from '@firebase/rules-unit-testing';
import { disableNetwork, doc, enableNetwork, setDoc, terminate, Timestamp } from 'firebase/firestore';

process.env.VITE_USE_EMULATORS = 'true';
const { db } = await import('../src/lib/firebase');
const { subscribePublicConsulta } = await import('../src/services/workshopService');

// Cada cenário tem o seu token: o que já foi lido fica no cache do SDK e responderia sem rede.
const INEXISTENTE = 'linkQueNuncaExistiu000000000000';
const REVOGADO = 'linkRevogadoPelaOficina00000000';
const ATIVO = 'linkAtivoDeUmOrcamento000000000';
const semRede = (token: string) => `${token}SemRede`;
let ambiente: RulesTestEnvironment;

before(async () => {
  ambiente = await initializeTestEnvironment({ projectId: 'demo-oficina' });
  await ambiente.withSecurityRulesDisabled(async (contexto) => {
    const admin = contexto.firestore();
    const base = { ownerUid: 'owner123', status: 'AGUARDANDO_APROVACAO', createdAt: Timestamp.now() };
    for (const token of [ATIVO, semRede(ATIVO)]) await setDoc(doc(admin, 'consultas', token), base);
    for (const token of [REVOGADO, semRede(REVOGADO)]) {
      await setDoc(doc(admin, 'consultas', token), { ...base, revokedAt: Timestamp.now() });
    }
  });
});

after(async () => {
  await terminate(db);
  await ambiente?.cleanup();
});

/** Assina o link e devolve os avisos na ordem em que chegaram. */
function acompanhar(token: string) {
  const avisos: string[] = [];
  let acordar = () => {};
  const anotar = (aviso: string) => {
    if (avisos.at(-1) !== aviso) avisos.push(aviso);
    acordar();
  };
  const parar = subscribePublicConsulta(token, {
    onConsulta: (consulta) => consulta && anotar('orçamento'),
    onVersions: () => {},
    onDecisions: () => {},
    onTimeline: () => {},
    onMissingOrInvalid: () => anotar('link inválido'),
    onUnavailable: () => anotar('sem conexão'),
  });
  const chegar = (aviso: string) =>
    new Promise<string[]>((pronto) => {
      acordar = () => {
        if (avisos.includes(aviso)) pronto(avisos);
      };
      acordar();
    });
  return { chegar, parar };
}

for (const [nome, token, esperado] of [
  ['o link que não existe é inválido', INEXISTENTE, 'link inválido'],
  ['o link revogado é inválido', REVOGADO, 'link inválido'],
  ['o link ativo abre o orçamento', ATIVO, 'orçamento'],
] as const) {
  test(nome, async (t) => {
    await enableNetwork(db);
    const assinatura = acompanhar(token);
    t.after(assinatura.parar);
    assert.deepEqual(await assinatura.chegar(esperado), [esperado]);
  });

  test(`${nome}, mesmo que a página abra sem rede e ela volte depois`, async (t) => {
    await disableNetwork(db);
    const assinatura = acompanhar(semRede(token));
    t.after(assinatura.parar);
    await assinatura.chegar('sem conexão');
    await enableNetwork(db);
    assert.deepEqual(await assinatura.chegar(esperado), ['sem conexão', esperado]);
  });
}
