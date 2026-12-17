import { test } from 'node:test';
import assert from 'node:assert/strict';
import { verifier } from '../doc-check.mjs';

const DOC = 'docs/DOCUMENTATION.md', NOUV = 'docs/NOUVEAUTES.md';
const REVUE = ['+Revue de sécurité : RAS.'];
const config = { code: ['scripts/', '.github/', 'package.json'], appli: ['app/', 'pubspec.yaml'], nouveautes: 'appli' };
const v = (fichiers, lignes = REVUE, messages = ['x'], c = config) => verifier({ fichiers, lignesAjouteesDoc: lignes, messages, config: c });

test('code avec doc complète : OK', () => assert.deepEqual(v(['app/a.js', DOC, NOUV]), []));
test('code sans DOCUMENTATION.md : échec', () => assert.ok(v(['app/a.js', NOUV], []).length));
test('code sans ligne Revue de sécurité : échec', () => assert.ok(v(['scripts/b.js', DOC], ['+autre']).length));
test('appli changée sans NOUVEAUTES.md : échec (dossier et fichier exact)', () => {
  assert.ok(v(['app/a.js', DOC]).length);
  assert.ok(v(['pubspec.yaml', DOC]).length);
});
test('un nom qui commence pareil n\'est pas un dossier de code', () => assert.deepEqual(v(['application.md', 'pubspec.yaml.bak'], []), []));
test('CI changée sans NOUVEAUTES.md : OK si nouveautes = appli', () => assert.deepEqual(v(['.github/workflows/ci.yml', DOC]), []));
test('CI changée sans NOUVEAUTES.md : échec si nouveautes = code', () => assert.ok(v(['.github/workflows/ci.yml', DOC], REVUE, ['x'], { ...config, nouveautes: 'code' }).length));
test('tests ou doc seuls : OK', () => assert.deepEqual(v(['tests/unit/a.test.js', 'README.md'], []), []));
test('[sans-doc] dispense', () => assert.deepEqual(v(['app/a.js'], [], ['fix [sans-doc]']), []));
