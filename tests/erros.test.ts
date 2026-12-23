import assert from 'node:assert/strict';
import test from 'node:test';
import { mensagemDeErro, registroDeErro } from '../src/domain/erros';

const erro = (code: string, message = 'Missing or insufficient permissions. user@exemplo.test') =>
  Object.assign(new Error(message), { code });

test('traduz o erro do Firestore para uma frase, nunca para JSON', () => {
  assert.equal(mensagemDeErro(erro('permission-denied'), true), 'Você não tem permissão para fazer isso. Atualize a página e tente de novo.');
  assert.equal(mensagemDeErro(erro('unavailable'), true), 'Sem conexão com o servidor. Confira a internet e tente de novo.');
  assert.equal(mensagemDeErro(erro('internal'), true), 'Não foi possível salvar. Tente de novo.');
  assert.equal(mensagemDeErro('qualquer coisa', false), 'Não foi possível carregar os dados. Atualize a página.');
});

test('o registro no console não leva e-mail, token nem identificador', () => {
  const linha = registroDeErro(erro('permission-denied'), 'write', 'consultas/tokenSecreto123/versions/2');
  assert.equal(linha, 'Firestore write em consultas/*/versions/*: permission-denied');
  assert.equal(registroDeErro(new Error('a@b.test'), 'list', null), 'Firestore list: desconhecido');
});
