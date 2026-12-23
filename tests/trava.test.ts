import assert from 'node:assert/strict';
import test from 'node:test';
import { criarTrava } from '../src/domain/trava';

test('clique duplo executa uma única gravação', async () => {
  const travar = criarTrava();
  let gravacoes = 0;
  const gravar = async () => {
    await new Promise((r) => setTimeout(r, 5));
    gravacoes++;
  };
  await Promise.all([travar(gravar), travar(gravar)]);
  assert.equal(gravacoes, 1);
});

test('a trava abre de novo, mesmo depois de falha', async () => {
  const travar = criarTrava();
  await assert.rejects(travar(async () => { throw new Error('falhou'); }));
  assert.equal(await travar(async () => 'ok'), 'ok');
});
