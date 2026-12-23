import assert from 'node:assert/strict';
import test from 'node:test';
import { criarTrava } from '../src/domain/trava';

const espera = () => new Promise((r) => setTimeout(r, 5));

test('clique duplo executa uma única gravação', async () => {
  const travar = criarTrava();
  let gravacoes = 0;
  const gravar = async () => {
    await espera();
    gravacoes++;
  };
  await Promise.all([travar('iniciar', gravar), travar('iniciar', gravar)]);
  assert.equal(gravacoes, 1);
});

test('uma ação em andamento não engole a ação seguinte', async () => {
  const travar = criarTrava();
  const feitas: string[] = [];
  const gravar = (nome: string) => async () => {
    await espera();
    feitas.push(nome);
  };
  await Promise.all([travar('iniciar', gravar('iniciar')), travar('pronto', gravar('pronto'))]);
  assert.deepEqual(feitas, ['iniciar', 'pronto']);
});

test('a trava abre de novo, mesmo depois de falha', async () => {
  const travar = criarTrava();
  await assert.rejects(travar('publicar', async () => { throw new Error('falhou'); }));
  assert.equal(await travar('publicar', async () => 'ok'), 'ok');
});
