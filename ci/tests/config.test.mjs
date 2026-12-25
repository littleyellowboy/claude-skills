import { test } from 'node:test';
import assert from 'node:assert/strict';
import { writeFileSync, mkdtempSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { lireConfig } from '../config.mjs';

const ecrire = (o) => { const f = join(mkdtempSync(join(tmpdir(), 'cfg-')), 'ci.config.json'); writeFileSync(f, JSON.stringify(o)); return f; };
test('valeurs par défaut', () => {
  const c = lireConfig(ecrire({ code: ['scripts/'], appli: ['app/'] }));
  assert.equal(c.nouveautes, 'appli');
  assert.deepEqual(c.ecriture, ['release', 'journal']);
  assert.equal(c.dureeMax, 30);
});
test('config invalide : refusée', () => {
  assert.throws(() => lireConfig(ecrire({ code: 'scripts/', appli: [] })));
  assert.throws(() => lireConfig(ecrire({ code: [], appli: [''] })));
  assert.throws(() => lireConfig(ecrire({ code: [], appli: [], nouveautes: 'tout' })));
  assert.throws(() => lireConfig(ecrire({ code: [], appli: [], ecriture: ['a b'] })));
  assert.throws(() => lireConfig(ecrire({ code: [], appli: [], dureeMax: 0 })));
  assert.throws(() => lireConfig(ecrire({ code: [], appli: [], dureeMax: '30' })));
});

test('parcours : défaut (tests/e2e/, integration_test/, test_driver/), liste de chemins validée', () => {
  assert.deepEqual(lireConfig(ecrire({ code: ['scripts/'], appli: ['app/'] })).parcours, ['tests/e2e/', 'integration_test/', 'test_driver/']);
  assert.deepEqual(lireConfig(ecrire({ code: ['scripts/'], appli: ['app/'], parcours: ['e2e/'] })).parcours, ['e2e/']);
  assert.throws(() => lireConfig(ecrire({ code: ['scripts/'], appli: ['app/'], parcours: 'e2e/' })), /parcours/);
  assert.throws(() => lireConfig(ecrire({ code: ['scripts/'], appli: ['app/'], parcours: [''] })), /parcours/);
});
