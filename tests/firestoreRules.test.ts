import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test, { after, before } from 'node:test';
import { initializeTestEnvironment, assertFails, assertSucceeds, type RulesTestEnvironment } from '@firebase/rules-unit-testing';
import { doc, getDoc, serverTimestamp, setDoc, Timestamp, updateDoc, writeBatch } from 'firebase/firestore';

const token = 'abcdefghijklmnopqrstuvwxyz123456';
const owner = 'owner123';
let environment: RulesTestEnvironment;

before(async () => {
  environment = await initializeTestEnvironment({
    projectId: 'demo-oficina',
    firestore: { rules: readFileSync('firestore.rules', 'utf8') },
  });
});

after(async () => {
  await environment?.cleanup();
});

async function seed(versionAgeDays: number, currentVersion = 1) {
  const now = Date.now();
  const issued = Timestamp.fromMillis(now - versionAgeDays * 86400000);
  await environment.withSecurityRulesDisabled(async context => {
    const db = context.firestore();
    await setDoc(doc(db, 'serviceOrders', 'order1'), {
      ownerUid: owner, workshopName: 'Oficina Piloto', clientName: 'Cliente Teste',
      clientContact: '71999999999', vehicleModel: 'Gol', vehiclePlate: 'ABC1D23',
      vehicleYear: 2018, reportedIssue: 'Barulho na roda', diagnosis: 'Teste de regras',
      publicToken: token, status: 'AGUARDANDO_APROVACAO', currentVersion,
      createdAt: issued, updatedAt: issued,
    });
    await setDoc(doc(db, 'consultas', token), {
      orderId: 'order1', ownerUid: owner, workshopName: 'Oficina Piloto',
      clientName: 'Cliente Teste', vehicleModel: 'Gol', vehiclePlate: 'ABC1D23',
      vehicleYear: 2018, diagnosis: 'Teste de regras', status: 'AGUARDANDO_APROVACAO',
      currentVersion, currentTotalCents: 10000, decidedVersion: 0, decisionReason: '',
      createdAt: issued, updatedAt: issued,
    });
    for (let number = 1; number <= currentVersion; number++) {
      await setDoc(doc(db, 'consultas', token, 'versions', String(number)), {
        versionNumber: number, ownerUid: owner, notes: '', totalCents: 10000,
        itemCount: 1, createdAt: issued,
      });
    }
  });
}

async function decide(version: number) {
  const db = environment.unauthenticatedContext().firestore();
  const consultation = doc(db, 'consultas', token);
  const decision = doc(db, 'consultas', token, 'decisions', String(version));
  const batch = writeBatch(db);
  batch.update(consultation, {
    status: 'APROVADO', decidedVersion: version, decisionReason: '',
    decidedAt: serverTimestamp(), updatedAt: serverTimestamp(),
  });
  batch.set(decision, {
    versionNumber: version, decision: 'APROVADO', reason: '', createdAt: serverTimestamp(),
  });
  return batch.commit();
}

test('consulta pontual não expõe atendimento privado nem permite listar links', async () => {
  await seed(1);
  const visitor = environment.unauthenticatedContext().firestore();
  const other = environment.authenticatedContext('other123', { email_verified: true }).firestore();
  await assertSucceeds(getDoc(doc(visitor, 'consultas', token)));
  await assertFails(getDoc(doc(visitor, 'serviceOrders', 'order1')));
  await assertFails(getDoc(doc(other, 'serviceOrders', 'order1')));
  assert.equal((await getDoc(doc(visitor, 'consultas', token))).data()?.clientContact, undefined);
});

test('bloqueia aprovação de proposta vencida e de versão antiga', async () => {
  await environment.clearFirestore();
  await seed(8);
  await assertFails(decide(1));
  await environment.clearFirestore();
  await seed(1, 2);
  await assertFails(decide(1));
});

test('aceita decisão da versão vigente dentro do prazo', async () => {
  await environment.clearFirestore();
  await seed(1);
  await assertSucceeds(decide(1));
});

test('a oficina pode revogar o link e o cliente perde acesso ao histórico', async () => {
  await environment.clearFirestore();
  await seed(1);
  const office = environment.authenticatedContext(owner, { email_verified: true }).firestore();
  await assertSucceeds(updateDoc(doc(office, 'consultas', token), {
    revokedAt: serverTimestamp(), updatedAt: serverTimestamp(),
  }));
  const visitor = environment.unauthenticatedContext().firestore();
  await assertFails(getDoc(doc(visitor, 'consultas', token)));
  await assertFails(getDoc(doc(visitor, 'consultas', token, 'versions', '1')));
  await assertSucceeds(getDoc(doc(office, 'consultas', token)));
  await assertFails(decide(1));
});

test('link inválido, conta alheia e conta não verificada não acessam o atendimento', async () => {
  await environment.clearFirestore();
  await seed(1);
  const visitor = environment.unauthenticatedContext().firestore();
  const other = environment.authenticatedContext('other123', { email_verified: true }).firestore();
  const unverified = environment.authenticatedContext(owner, { email_verified: false }).firestore();
  await assertFails(getDoc(doc(visitor, 'consultas', 'curto')));
  await assertFails(getDoc(doc(other, 'serviceOrders', 'order1')));
  await assertFails(getDoc(doc(unverified, 'serviceOrders', 'order1')));
});

test('falha de gravação não altera a situação e aprovação não libera edição da proposta', async () => {
  await environment.clearFirestore();
  await seed(1);
  const visitor = environment.unauthenticatedContext().firestore();
  const consultation = doc(visitor, 'consultas', token);
  await assertFails(updateDoc(consultation, {
    status: 'EM_EXECUCAO', updatedAt: serverTimestamp(),
  }));
  assert.equal((await getDoc(consultation)).data()?.status, 'AGUARDANDO_APROVACAO');
  await assertSucceeds(decide(1));
  const office = environment.authenticatedContext(owner, { email_verified: true }).firestore();
  await assertFails(updateDoc(doc(office, 'consultas', token), {
    currentTotalCents: 20000, updatedAt: serverTimestamp(),
  }));
  await assertFails(updateDoc(doc(office, 'consultas', token, 'versions', '1'), {
    totalCents: 20000,
  }));
});

test('aditivo durante a execução publica v2 e exige outra autorização', async () => {
  await environment.clearFirestore();
  await seed(1);
  await environment.withSecurityRulesDisabled(async context => {
    const admin = context.firestore();
    await updateDoc(doc(admin, 'consultas', token), {
      status: 'EM_EXECUCAO', decidedVersion: 1,
    });
    await updateDoc(doc(admin, 'serviceOrders', 'order1'), { status: 'EM_EXECUCAO' });
    await setDoc(doc(admin, 'consultas', token, 'decisions', '1'), {
      versionNumber: 1, decision: 'APROVADO', reason: '', createdAt: Timestamp.now(),
    });
  });
  const office = environment.authenticatedContext(owner, { email_verified: true }).firestore();
  const batch = writeBatch(office);
  batch.update(doc(office, 'consultas', token), {
    status: 'AGUARDANDO_APROVACAO', currentVersion: 2, currentTotalCents: 15000,
    decidedVersion: 0, decisionReason: '', decidedAt: null, updatedAt: serverTimestamp(),
  });
  batch.set(doc(office, 'consultas', token, 'versions', '2'), {
    versionNumber: 2, ownerUid: owner, notes: 'Serviço adicional',
    totalCents: 15000, itemCount: 1, createdAt: serverTimestamp(),
  });
  batch.update(doc(office, 'serviceOrders', 'order1'), {
    status: 'AGUARDANDO_APROVACAO', currentVersion: 2, updatedAt: serverTimestamp(),
  });
  await assertSucceeds(batch.commit());
  const visitor = environment.unauthenticatedContext().firestore();
  assert.equal((await getDoc(doc(visitor, 'consultas', token))).data()?.decidedVersion, 0);
  await assertFails(decide(1));
  await assertSucceeds(decide(2));
});

test('entrega registrada por engano volta a pronto sem apagar o histórico', async () => {
  await environment.clearFirestore();
  await seed(1);
  await environment.withSecurityRulesDisabled(async context => {
    const admin = context.firestore();
    await updateDoc(doc(admin, 'consultas', token), {
      status: 'ENTREGUE', decidedVersion: 1,
    });
    await updateDoc(doc(admin, 'serviceOrders', 'order1'), { status: 'ENTREGUE' });
  });
  const visitor = environment.unauthenticatedContext().firestore();
  await assertFails(updateDoc(doc(visitor, 'consultas', token), {
    status: 'PRONTO_ENTREGA', updatedAt: serverTimestamp(),
  }));
  const office = environment.authenticatedContext(owner, { email_verified: true }).firestore();
  const batch = writeBatch(office);
  batch.update(doc(office, 'consultas', token), {
    status: 'PRONTO_ENTREGA', updatedAt: serverTimestamp(),
  });
  batch.update(doc(office, 'serviceOrders', 'order1'), {
    status: 'PRONTO_ENTREGA', updatedAt: serverTimestamp(),
  });
  batch.set(doc(office, 'consultas', token, 'timeline', 'correction1'), {
    type: 'ENTREGA_RETIFICADA', versionNumber: 1, actorRole: 'OFICINA',
    description: 'Entrega registrada por engano, retorno a Pronto para entrega.',
    createdAt: serverTimestamp(),
  });
  await assertSucceeds(batch.commit());
  assert.equal((await getDoc(doc(office, 'consultas', token))).data()?.status, 'PRONTO_ENTREGA');
});
