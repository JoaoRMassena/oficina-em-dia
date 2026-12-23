import assert from 'node:assert/strict';
import test from 'node:test';
import { separarItens } from '../src/domain/orcamento';

test('separa serviços de peças e soma cada parte', () => {
  const grupos = separarItens([
    { kind: 'PECA', totalCents: 1000 },
    { kind: 'SERVICO', totalCents: 500 },
    { kind: 'PECA', totalCents: 250 },
  ]);
  assert.deepEqual(grupos.map((g) => [g.titulo, g.itens.length, g.totalCents]), [
    ['Serviços', 1, 500],
    ['Peças', 2, 1250],
  ]);
});

test('não cria grupo vazio', () => {
  assert.deepEqual(separarItens([{ kind: 'PECA', totalCents: 1 }]).map((g) => g.titulo), ['Peças']);
  assert.deepEqual(separarItens([]), []);
});
