import { test } from 'node:test';
import assert from 'node:assert/strict';
import { corpsAvec, etiquettes, lireDemande, valide } from '../../plugins/pratiques-dev/skills/traiter-demande/etape.mjs';

const T = Date.parse('2026-12-29T20:31:07.123Z');
test('étape : une seule ligne en haut, le reste du corps intact, retirée à la fin', () => {
  const corps = '## Prompt\r\n> texte <!-- autre --> gardé\r\n';
  const a = corpsAvec(corps, 'Code', T);
  assert.equal(a, '<!-- etape: Code | 2026-12-29T20:31:07Z -->\n## Prompt\n> texte <!-- autre --> gardé\n');
  const b = corpsAvec(a, 'Tests', T + 60000);
  assert.equal(b, '<!-- etape: Tests | 2026-12-29T20:32:07Z -->\n## Prompt\n> texte <!-- autre --> gardé\n');
  assert.equal(corpsAvec(b, null, T), '## Prompt\n> texte <!-- autre --> gardé\n');
  assert.equal(corpsAvec(null, null, T), '');
});
test('étape : entrées refusées', () => {
  assert.ok(valide('moi/repo-1', '12', 'Tests et captures') && valide('moi/repo', '1', 'fin'));
  for (const x of [['moi', '1', 'a'], ['moi/..', '1', 'a'], ['moi/repo', '0', 'a'], ['moi/repo', '1/labels', 'a'], ['moi/repo', '1', ''], ['moi/repo', '1', 'a --> b'], ['moi/repo', '1', 'a | b'], ['moi/repo', '1', 'a\nb'], ['moi/repo', '1', 'x'.repeat(41)], []]) assert.equal(valide(...x), false, JSON.stringify(x));
});
test('étape : la demande suivante est notée avant de retirer celle qui finit', () => {
  assert.deepEqual(lireDemande(['moi/a', '1', 'Code']), [['moi/a', '1', 'Code']]);
  assert.deepEqual(lireDemande(['moi/a', '1', 'fin']), [['moi/a', '1', 'fin']]);
  assert.deepEqual(lireDemande(['moi/a', '1', 'fin', 'moi/b', '2', 'Lecture']), [['moi/b', '2', 'Lecture'], ['moi/a', '1', 'fin']]);
  for (const x of [['moi/a', '1', 'Code', 'moi/b', '2', 'Lecture'], ['moi/a', '1', 'fin', 'moi/a', '1', 'Code'], ['moi/a', '1', 'fin', 'moi/b', '2', 'fin'], ['moi/a', '1', 'fin', 'moi/b', '2'],
    ['moi/a', '1', 'fin', 'moi/b', '2', 'a | b'], ['moi/a', '1', 'fin', 'moi/b/../c', '2', 'Code'], []]) assert.equal(lireDemande(x), null, JSON.stringify(x));
});
test('étape : une issue reprise n’attend plus l’utilisateur ; à la fin, « à valider » posé à la livraison reste', () => {
  assert.deepEqual(etiquettes(['feat', 'à valider', 'besoin de précisions'], false), ['feat', 'en cours']);
  assert.deepEqual(etiquettes(['fix', 'en cours'], false), ['fix', 'en cours']);
  assert.deepEqual(etiquettes(['feat', 'en cours', 'à valider'], true), ['feat', 'à valider']);
});
