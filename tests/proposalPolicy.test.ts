import assert from 'node:assert/strict';
import test from 'node:test';
import {
  canPublishNextVersion,
  expiresAt,
  isExpired,
  proposalValidityDays,
} from '../src/domain/proposalPolicy';

test('a proposta vence sete dias após a publicação', () => {
  const publication = new Date('2026-11-18T10:00:00.000Z');
  assert.equal(proposalValidityDays, 7);
  assert.equal(expiresAt(publication)?.toISOString(), '2026-11-25T10:00:00.000Z');
  assert.equal(isExpired(publication, new Date('2026-11-25T09:59:59.999Z')), false);
  assert.equal(isExpired(publication, new Date('2026-11-25T10:00:00.000Z')), true);
});

test('a versão pode ser refeita após recusa, vencimento ou aditivo durante execução', () => {
  assert.equal(canPublishNextVersion('RECUSADO', false), true);
  assert.equal(canPublishNextVersion('AGUARDANDO_APROVACAO', true), true);
  assert.equal(canPublishNextVersion('EM_EXECUCAO', false), true);
  assert.equal(canPublishNextVersion('AGUARDANDO_APROVACAO', false), false);
  assert.equal(canPublishNextVersion('APROVADO', false), false);
  assert.equal(canPublishNextVersion('ENTREGUE', true), false);
});
