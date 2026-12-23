import assert from 'node:assert/strict';
import test from 'node:test';
import { estadoDoPerfil } from '../src/domain/perfil';

test('conta sem perfil precisa informar o nome da oficina, sem nome inventado', () => {
  assert.equal(estadoDoPerfil(undefined), 'carregando');
  assert.equal(estadoDoPerfil(null), 'sem-nome');
  assert.equal(estadoDoPerfil({ workshopName: ' ' }), 'sem-nome');
  assert.equal(estadoDoPerfil({ workshopName: 'Oficina do Zé' }), 'pronto');
});
