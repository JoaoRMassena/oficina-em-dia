import assert from 'node:assert/strict';
import test from 'node:test';
import { grupoDoPatio, proximaAcao, situarNoPatio } from '../src/domain/patio';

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

const agora = new Date(2026, 11, 23, 12);
const ontem = new Date(2026, 11, 22, 12);
const haNoveDias = new Date(2026, 11, 14, 12);
const base = { status: 'AGUARDANDO_APROVACAO', publicadaEm: ontem, revogado: false, execucaoIniciada: false } as const;

test('proposta que vence com a página aberta muda de grupo e de ação', () => {
  assert.equal(situarNoPatio(base, agora).grupo, 'cliente');
  const depois = situarNoPatio(base, new Date(2026, 11, 29, 12));
  assert.equal(depois.grupo, 'voce');
  assert.equal(depois.acao, 'Publicar nova versão');
  assert.equal(depois.legenda, 'Proposta vencida');
  assert.equal(situarNoPatio({ ...base, publicadaEm: haNoveDias }, agora).vencido, true);
});

test('link revogado volta para a oficina sem prometer nova versão', () => {
  const linha = situarNoPatio({ ...base, revogado: true }, agora);
  assert.equal(linha.grupo, 'voce');
  assert.equal(linha.acao, 'Ver ficha');
  assert.equal(linha.legenda, 'Link revogado');
});

test('aditivo pendente mantém o nível em Execução e pede nova aprovação', () => {
  const linha = situarNoPatio({ ...base, execucaoIniciada: true }, agora);
  assert.equal(linha.etapa, 2);
  assert.equal(linha.legenda, 'Aditivo aguarda nova aprovação');
  const recusado = situarNoPatio({ ...base, status: 'RECUSADO', execucaoIniciada: true }, agora);
  assert.equal(recusado.legenda, 'Aditivo recusado');
  assert.equal(recusado.sinal, 'recusado');
});
