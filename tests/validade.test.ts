import assert from 'node:assert/strict';
import test from 'node:test';
import { resumoValidade } from '../src/domain/validade';

// Datas em hora local: publicada em 23/12 às 10h, vence em 30/12 às 10h.
const publicada = new Date(2026, 11, 23, 10);

test('mostra a data e os dias que faltam', () => {
  const resumo = resumoValidade(publicada, new Date(2026, 11, 23, 18));
  assert.equal(resumo.data, '30/12');
  assert.equal(resumo.vencida, false);
  assert.equal(resumo.prazo, 'faltam 7 dias');
  assert.equal(resumo.diasRestantes, 7);
});

test('conta os dias do calendário na véspera e no dia', () => {
  assert.equal(resumoValidade(publicada, new Date(2026, 11, 29, 23)).prazo, 'vence amanhã');
  assert.equal(resumoValidade(publicada, new Date(2026, 11, 30, 9, 59)).prazo, 'vence hoje');
});

test('vence no instante exato, com a página aberta', () => {
  const resumo = resumoValidade(publicada, new Date(2026, 11, 30, 10));
  assert.equal(resumo.vencida, true);
  assert.equal(resumo.prazo, 'peça uma nova versão');
  assert.equal(resumo.diasRestantes, 0);
});
