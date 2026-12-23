import assert from 'node:assert/strict';
import test, { after } from 'node:test';
import { disableNetwork, terminate } from 'firebase/firestore';

// SDK real com a rede desligada: não precisa de emulador nem sai da máquina.
process.env.VITE_USE_EMULATORS = 'true';
const { db } = await import('../src/lib/firebase');
const { fetchVersionItems, subscribePublicConsulta } = await import('../src/services/workshopService');

const TOKEN = 'linkValidoQueORedeNaoAlcanca0000';

after(() => terminate(db));

test('sem rede, o link não é dado como inválido', async () => {
  await disableNetwork(db);
  const avisos: string[] = [];
  let parar = () => {};
  await new Promise<void>((pronto) => {
    parar = subscribePublicConsulta(TOKEN, {
      onConsulta: () => {},
      onVersions: () => {},
      onDecisions: () => {},
      onTimeline: () => {},
      onMissingOrInvalid: () => {
        avisos.push('link inválido');
        pronto();
      },
      onUnavailable: () => {
        avisos.push('sem conexão');
        pronto();
      },
    });
  });
  parar();
  assert.deepEqual(avisos, ['sem conexão']);
});

test('sem rede, os itens não viram uma lista vazia', async () => {
  await disableNetwork(db);
  await assert.rejects(fetchVersionItems(TOKEN, 1), /Sem conexão/);
});
