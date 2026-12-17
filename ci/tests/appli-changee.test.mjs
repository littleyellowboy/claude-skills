import { test } from 'node:test';
import assert from 'node:assert/strict';
import { doitPublier } from '../appli-changee.mjs';

const config = { code: ['scripts/'], appli: ['app/', 'pubspec.yaml'] };
test('pas de Release quand seuls tests, doc ou scripts changent', () => {
  assert.equal(doitPublier({ dernierTag: 'v1.0.3', fichiersChanges: ['tests/x.js', 'docs/DOCUMENTATION.md', 'scripts/a.js'], manuel: false, config }), false);
});
test('Release quand l\'appli change', () => {
  assert.equal(doitPublier({ dernierTag: 'v1.0.3', fichiersChanges: ['app/a.js'], manuel: false, config }), true);
  assert.equal(doitPublier({ dernierTag: 'v1.0.3', fichiersChanges: ['pubspec.yaml'], manuel: false, config }), true);
});
test('première Release et lancement manuel publient toujours', () => {
  assert.equal(doitPublier({ dernierTag: '', fichiersChanges: [], manuel: false, config }), true);
  assert.equal(doitPublier({ dernierTag: 'v1.0.3', fichiersChanges: [], manuel: true, config }), true);
});
