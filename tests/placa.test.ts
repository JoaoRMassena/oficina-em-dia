import assert from 'node:assert/strict';
import test from 'node:test';
import { lerPlaca } from '../src/domain/placa';

test('reconhece Mercosul com ou sem hífen', () => {
  assert.deepEqual(lerPlaca('BRA2E19'), { formato: 'mercosul', texto: 'BRA2E19' });
  assert.deepEqual(lerPlaca('BRA-2E19'), { formato: 'mercosul', texto: 'BRA2E19' });
});

test('reconhece a placa antiga e põe o hífen', () => {
  assert.deepEqual(lerPlaca('abc1234'), { formato: 'antiga', texto: 'ABC-1234' });
  assert.deepEqual(lerPlaca(' ABC-1234 '), { formato: 'antiga', texto: 'ABC-1234' });
});

test('o que foge do padrão é mostrado como veio, sem quebrar', () => {
  assert.deepEqual(lerPlaca('ab12'), { formato: 'livre', texto: 'AB12' });
  assert.deepEqual(lerPlaca('A-B-C-1-2-34'), { formato: 'livre', texto: 'A-B-C-1-2-34' });
  assert.deepEqual(lerPlaca(''), { formato: 'livre', texto: '' });
});
