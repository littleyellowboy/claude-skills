import { test } from 'node:test';
import assert from 'node:assert/strict';
import { problemesCI } from '../ci-check.mjs';

const OK = `name: CI
on:
  push:
    branches: [main]
permissions: {}
jobs:
  unit:
    runs-on: ubuntu-latest
    timeout-minutes: 5
    permissions:
      contents: read
    steps:
      - uses: actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1 # v7.0.1
        with:
          persist-credentials: false
      - run: npm ci --ignore-scripts
  release:
    runs-on: ubuntu-latest
    timeout-minutes: 5
    permissions:
      contents: write
    steps:
      - run: echo ok
`;
test('workflow conforme : aucun problème', () => assert.deepEqual(problemesCI(OK), []));
const MUTATIONS = {
  'permissions globales retirées': (t) => t.replace('permissions: {}\n', ''),
  'action par tag': (t) => t.replace(/checkout@[0-9a-f]{40}/, 'checkout@v7'),
  'version en commentaire retirée': (t) => t.replace(' # v7.0.1', ''),
  'persist-credentials retiré': (t) => t.replace('persist-credentials: false', 'fetch-depth: 1'),
  'pull_request_target': (t) => t.replace('  push:', '  pull_request_target:\n  push:'),
  'npm install': (t) => t.replace('npm ci --ignore-scripts', 'npm install'),
  'écriture sur unit': (t) => t.replace('contents: read', 'contents: write'),
  'job sans permissions': (t) => t.replace('    permissions:\n      contents: read\n', ''),
  'npx sans version': (t) => t.replace('echo ok', 'npx --yes wrangler deploy'),
  'durée retirée': (t) => t.replace('    timeout-minutes: 5\n', ''),
  'durée trop longue': (t) => t.replace('timeout-minutes: 5', 'timeout-minutes: 31'),
};
for (const [nom, muter] of Object.entries(MUTATIONS)) {
  test(`mutation détectée : ${nom}`, () => { const m = muter(OK); assert.notEqual(m, OK); assert.ok(problemesCI(m).length > 0); });
}
test('droit d\'écriture permis pour les jobs listés', () => assert.deepEqual(problemesCI(OK.replace('contents: read', 'issues: write'), { ecriture: ['unit', 'release'] }), []));
test('durée max réglable par projet', () => {
  const long = OK.replace('timeout-minutes: 5', 'timeout-minutes: 45');
  assert.ok(problemesCI(long).length > 0);
  assert.deepEqual(problemesCI(long, { dureeMax: 45 }), []);
});

const APPEL = `name: Agent
on:
  workflow_dispatch:
permissions: {}
jobs:
  revue:
    permissions:
      contents: read
      issues: write
    uses: littleyellowboy/agents-claude/.github/workflows/revue.yml@0123456789abcdef0123456789abcdef01234567 # v1
    secrets:
      CLAUDE_CODE_OAUTH_TOKEN: \${{ secrets.CLAUDE_CODE_OAUTH_TOKEN }}
`;
test('workflow réutilisable appelé : épinglé par SHA, sans timeout-minutes (bornée par le workflow appelé)', () => {
  assert.deepEqual(problemesCI(APPEL, { ecriture: ['revue'] }), []);
  assert.ok(problemesCI(APPEL.replace(/@[0-9a-f]{40}/, '@main'), { ecriture: ['revue'] }).some((x) => /épinglé par SHA/.test(x)), 'branche refusée');
  assert.ok(problemesCI(APPEL.replace('littleyellowboy/agents-claude/.github/workflows/revue.yml', 'autre/depot/action'), { ecriture: ['revue'] }).some((x) => /workflow réutilisable/.test(x)), 'pas un workflow');
  assert.ok(problemesCI(APPEL.replace('    uses:', '    runs-on: ubuntu-latest\n    uses:'), { ecriture: ['revue'] }).some((x) => /mélangés/.test(x)));
  assert.ok(problemesCI(APPEL, { ecriture: [] }).some((x) => /droit d'écriture/.test(x)), 'droits toujours contrôlés');
  assert.ok(problemesCI(APPEL.replace('    uses:', '    usesx:')).some((x) => /timeout-minutes/.test(x)), 'un job normal garde sa durée bornée');
});
