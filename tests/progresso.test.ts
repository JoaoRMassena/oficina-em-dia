import assert from 'node:assert/strict';
import test from 'node:test';
import { etapaAtual, etapaDaVareta } from '../src/domain/progresso';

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
