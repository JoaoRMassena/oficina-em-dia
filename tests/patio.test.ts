import assert from 'node:assert/strict';
import test from 'node:test';
import { grupoDoPatio, proximaAcao } from '../src/domain/patio';

test('agrupa o pátio por quem precisa agir', () => {
  assert.equal(grupoDoPatio('RASCUNHO', false), 'voce');
  assert.equal(grupoDoPatio('APROVADO', false), 'voce');
  assert.equal(grupoDoPatio('RECUSADO', false), 'voce');
  assert.equal(grupoDoPatio('AGUARDANDO_APROVACAO', false), 'cliente');
  assert.equal(grupoDoPatio('AGUARDANDO_APROVACAO', true), 'voce');
  assert.equal(grupoDoPatio('EM_EXECUCAO', false), 'servico');
  assert.equal(grupoDoPatio('PRONTO_ENTREGA', false), 'pronto');
  assert.equal(grupoDoPatio('ENTREGUE', false), 'entregue');
});

test('data antiga não tira do grupo quem já passou da aprovação', () => {
  assert.equal(grupoDoPatio('EM_EXECUCAO', true), 'servico');
  assert.equal(grupoDoPatio('ENTREGUE', true), 'entregue');
});

test('cada situação diz o próximo passo', () => {
  assert.equal(proximaAcao('RASCUNHO', false), 'Terminar orçamento');
  assert.equal(proximaAcao('AGUARDANDO_APROVACAO', false), 'Ver proposta');
  assert.equal(proximaAcao('AGUARDANDO_APROVACAO', true), 'Publicar nova versão');
  assert.equal(proximaAcao('RECUSADO', false), 'Revisar orçamento');
  assert.equal(proximaAcao('APROVADO', false), 'Iniciar serviço');
  assert.equal(proximaAcao('EM_EXECUCAO', false), 'Marcar como pronto');
  assert.equal(proximaAcao('PRONTO_ENTREGA', false), 'Registrar entrega');
  assert.equal(proximaAcao('ENTREGUE', false), 'Ver ficha');
});
