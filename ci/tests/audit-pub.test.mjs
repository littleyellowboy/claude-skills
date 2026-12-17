import { test } from 'node:test';
import assert from 'node:assert/strict';
import { lirePaquets, auditer } from '../audit-pub.mjs';

const LOCK = `packages:
  speech_to_text:
    dependency: "direct main"
    description:
      name: speech_to_text
      sha256: "abc"
      url: "https://pub.dev"
    source: hosted
    version: "7.0.0"
  flutter:
    dependency: "direct main"
    description: flutter
    source: sdk
    version: "0.0.0"
  share_plus:
    dependency: "direct main"
    description:
      name: share_plus
      url: "https://pub.dev"
    source: hosted
    version: "10.1.4"
sdks:
  dart: ">=3.5.0 <4.0.0"
`;

const reponse = (objet, ok = true) => async () => ({ ok, status: ok ? 200 : 500, text: async () => JSON.stringify(objet) });

test('lit les paquets hébergés de pubspec.lock, ignore le SDK', () => {
  assert.deepEqual(lirePaquets(LOCK), [{ nom: 'speech_to_text', version: '7.0.0' }, { nom: 'share_plus', version: '10.1.4' }]);
});


test('entrée piégée dans pubspec.lock : refusée', () => {
  assert.throws(() => lirePaquets(LOCK.replace('version: "7.0.0"', 'version: "7.0.0;rm -rf /"')));
  assert.throws(() => lirePaquets('rien'));
});

test('aucune vulnérabilité : liste vide', async () => {
  assert.deepEqual(await auditer(lirePaquets(LOCK), reponse({ results: [{}, { vulns: [] }] })), []);
});

test('vulnérabilité connue : signalée avec son identifiant', async () => {
  const v = await auditer(lirePaquets(LOCK), reponse({ results: [{}, { vulns: [{ id: 'GHSA-xxxx' }] }] }));
  assert.deepEqual(v, [{ nom: 'share_plus', version: '10.1.4', ids: ['GHSA-xxxx'] }]);
});

test('requête : écosystème Pub, sans identifiants', async () => {
  let envoye;
  await auditer(lirePaquets(LOCK), async (url, opts) => { envoye = { url, opts }; return { ok: true, text: async () => '{"results":[{},{}]}' }; });
  assert.equal(envoye.url, 'https://api.osv.dev/v1/querybatch');
  assert.equal(envoye.opts.credentials, 'omit');
  assert.equal(JSON.parse(envoye.opts.body).queries[0].package.ecosystem, 'Pub');
});

test('réponse inattendue ou erreur HTTP : l\'audit échoue (jamais « OK » par défaut)', async () => {
  const p = lirePaquets(LOCK);
  await assert.rejects(auditer(p, reponse({ results: [{}] })));
  await assert.rejects(auditer(p, reponse({ nope: 1 })));
  await assert.rejects(auditer(p, reponse({ results: [{}, { vulns: 'x' }] })));
  await assert.rejects(auditer(p, reponse({}, false)));
  await assert.rejects(auditer(p, async () => ({ ok: true, text: async () => 'x'.repeat(1_000_001) })));
});
