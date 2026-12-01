import assert from 'node:assert/strict';
import test from 'node:test';
import {
  adminDivisionScopes,
  documentMatchesAdminScope,
  normalizeDivisionScope,
} from './divisionScope.js';

test('normalizes known division aliases without accepting unknown scopes', () => {
  assert.equal(normalizeDivisionScope('U1 Studio'), 'u1');
  assert.equal(normalizeDivisionScope('Mahdev Online Mart'), 'mart');
  assert.equal(normalizeDivisionScope('unknown-division'), null);
});

test('matches scoped documents and rejects missing or conflicting division attribution', () => {
  const scopes = new Set(['sws']);
  assert.equal(documentMatchesAdminScope('portfolio', {
    id: 'project-1',
    data: { divisionId: 'sws' },
  }, scopes), true);
  assert.equal(documentMatchesAdminScope('portfolio', {
    id: 'project-2',
    data: { divisionId: 'sws', division: 'u1' },
  }, scopes), false);
  assert.equal(documentMatchesAdminScope('portfolio', {
    id: 'legacy-project',
    data: {},
  }, scopes), false);
});

test('division documents are scoped by document ID', () => {
  const scopes = new Set(['u1']);
  assert.equal(documentMatchesAdminScope('divisions', {
    id: 'u1-studio',
    data: {},
  }, scopes), true);
  assert.equal(documentMatchesAdminScope('divisions', {
    id: 'sws',
    data: {},
  }, scopes), false);
});

test('does not turn a global marker into a division-wide scope', () => {
  const scopes = adminDivisionScopes({
    id: 'editor@example.com',
    name: 'Editor',
    email: 'editor@example.com',
    role: 'editor',
    divisionAccess: ['all'],
    createdAt: new Date(0).toISOString(),
  });
  assert.equal(scopes.size, 0);
});
