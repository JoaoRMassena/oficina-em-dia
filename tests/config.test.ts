import assert from 'node:assert/strict';
import test from 'node:test';
import { lerConfiguracao } from '../src/lib/firebaseConfig';

const completa = {
  VITE_FIREBASE_API_KEY: 'chave',
  VITE_FIREBASE_AUTH_DOMAIN: 'exemplo.firebaseapp.com',
  VITE_FIREBASE_PROJECT_ID: 'exemplo',
  VITE_FIREBASE_APP_ID: 'app',
};

test('com emulador, usa sempre o projeto demo e ignora as variáveis reais', () => {
  const resultado = lerConfiguracao({ ...completa, VITE_USE_EMULATORS: 'true', VITE_FIREBASE_DATABASE_ID: 'outro' });
  assert.ok(resultado.ok);
  assert.equal(resultado.emuladores, true);
  assert.equal(resultado.opcoes.projectId, 'demo-oficina');
  assert.equal(resultado.bancoId, '(default)');
});

test('sem emulador, lê as variáveis e usa o banco (default)', () => {
  const resultado = lerConfiguracao(completa);
  assert.ok(resultado.ok);
  assert.equal(resultado.emuladores, false);
  assert.equal(resultado.opcoes.projectId, 'exemplo');
  assert.equal(resultado.bancoId, '(default)');
});

test('aceita um banco nomeado por variável', () => {
  const resultado = lerConfiguracao({ ...completa, VITE_FIREBASE_DATABASE_ID: 'banco-x' });
  assert.ok(resultado.ok);
  assert.equal(resultado.bancoId, 'banco-x');
});

test('sem configuração, lista o que falta', () => {
  const resultado = lerConfiguracao({ VITE_FIREBASE_API_KEY: 'chave' });
  assert.ok(!resultado.ok);
  assert.deepEqual(resultado.faltando, [
    'VITE_FIREBASE_AUTH_DOMAIN',
    'VITE_FIREBASE_PROJECT_ID',
    'VITE_FIREBASE_APP_ID',
  ]);
});
