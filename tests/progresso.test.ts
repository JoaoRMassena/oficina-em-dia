import assert from 'node:assert/strict';
import test from 'node:test';
import { etapaAtual, etapaDaVareta, nivelDaVareta } from '../src/domain/progresso';

test('cada situação tem sua etapa na vareta', () => {
  assert.equal(etapaAtual('RASCUNHO'), 0);
  assert.equal(etapaAtual('AGUARDANDO_APROVACAO'), 1);
  assert.equal(etapaAtual('RECUSADO'), 1);
  assert.equal(etapaAtual('APROVADO'), 2);
  assert.equal(etapaAtual('EM_EXECUCAO'), 2);
  assert.equal(etapaAtual('PRONTO_ENTREGA'), 3);
  assert.equal(etapaAtual('ENTREGUE'), 4);
});

test('aditivo durante a execução não faz a vareta recuar', () => {
  assert.equal(etapaDaVareta('AGUARDANDO_APROVACAO', true), 2);
  assert.equal(etapaDaVareta('RECUSADO', true), 2);
  assert.equal(etapaDaVareta('AGUARDANDO_APROVACAO', false), 1);
  assert.equal(etapaDaVareta('PRONTO_ENTREGA', true), 3);
});

test('aprovado para na marca de Execução; em execução passa dela até a metade', () => {
  assert.equal(nivelDaVareta('RASCUNHO', false), 10);
  assert.equal(nivelDaVareta('AGUARDANDO_APROVACAO', false), 30);
  assert.equal(nivelDaVareta('APROVADO', false), 50);
  assert.equal(nivelDaVareta('EM_EXECUCAO', false), 60);
  assert.equal(nivelDaVareta('PRONTO_ENTREGA', false), 70);
  assert.equal(nivelDaVareta('ENTREGUE', false), 90);
});

test('aditivo pendente, recusado ou reaprovado não baixa o nível de quem já começou', () => {
  assert.equal(nivelDaVareta('AGUARDANDO_APROVACAO', true), 60);
  assert.equal(nivelDaVareta('RECUSADO', true), 60);
  assert.equal(nivelDaVareta('APROVADO', true), 60);
});
