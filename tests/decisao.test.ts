import assert from 'node:assert/strict';
import test from 'node:test';
import { podeDecidir } from '../src/domain/decisao';

const base = { status: 'AGUARDANDO_APROVACAO', temVersao: true, itensCarregados: true, vencida: false, jaDecidiu: false } as const;

test('só decide quem está vendo os itens de uma proposta válida e sem resposta', () => {
  assert.equal(podeDecidir(base), true);
  assert.equal(podeDecidir({ ...base, itensCarregados: false }), false);
  assert.equal(podeDecidir({ ...base, temVersao: false }), false);
  assert.equal(podeDecidir({ ...base, vencida: true }), false);
  assert.equal(podeDecidir({ ...base, jaDecidiu: true }), false);
  assert.equal(podeDecidir({ ...base, status: 'APROVADO' }), false);
});
