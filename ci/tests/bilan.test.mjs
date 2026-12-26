import test from 'node:test';
import assert from 'node:assert/strict';
import { bilan } from '../../plugins/pratiques-dev/skills/publier/bilan.mjs';

const s = (iso) => Date.parse(iso) / 1000;
const debut = s('2026-12-26T14:27:00Z'), push = s('2026-12-26T14:30:00Z');
const run = (x) => ({ name: 'CI', run_number: 12, html_url: 'https://github.com/o/r/actions/runs/1', status: 'completed', conclusion: 'success', created_at: '2026-12-26T14:30:05Z', updated_at: '2026-12-26T14:32:00Z', ...x });
const issue = (x) => ({ number: 7, title: '[v1.2.0] Une demande', html_url: 'https://github.com/o/r/issues/7', created_at: '2026-12-01T00:00:00Z', ...x });
const depot = (x) => ({ depot: 'o/r', runs: [run()], issues: [issue()], release: { published_at: '2026-12-26T14:31:50Z', assets: [{ name: 'r-v1.2.0.apk', browser_download_url: 'https://github.com/o/r/releases/download/v1.2.0/r-v1.2.0.apk' }, { name: 'x.txt', browser_download_url: 'https://x' }] }, ...x });

test('bilan : la forme exacte', () => {
  assert.equal(bilan({ debut, push, fait: '1 nouveauté', depots: [depot()] }), `**Temps** (prompt à 15h27)
- 1 nouveauté … 3 min
- Tests, déploiement … 2 min
- Total : 5 min (à 15h32)

**CI** : [CI #12](https://github.com/o/r/actions/runs/1) ✅

**APK** : [r-v1.2.0.apk](https://github.com/o/r/releases/download/v1.2.0/r-v1.2.0.apk)

**Issues**
- [#7](https://github.com/o/r/issues/7) Une demande · modifiée`);
});

test('bilan : toutes les CI dans l’ordre, sans la question au PC ; plusieurs repos nommés', () => {
  const t = bilan({ debut, push, fait: 'x', depots: [
    depot({ runs: [run({ run_number: 14 }), run({ name: 'PC prêt ? abc', run_number: 3 }), run({ run_number: 13, conclusion: 'failure' }), run({ run_number: 2, created_at: '2026-12-26T10:00:00Z' })] }),
    depot({ depot: 'o/autre', runs: [run({ status: 'in_progress', conclusion: null })], issues: [], release: null })] });
  assert.match(t, /\*\*CI\*\* : \[r CI #13\]\([^)]*\) ❌ · \[r CI #14\]\([^)]*\) ✅ · \[autre CI #12\]\([^)]*\) en cours\n/);
  assert.doesNotMatch(t, /PC prêt|#2\]/);
});

test('bilan : rien lancé, rien publié : c’est dit', () => {
  const t = bilan({ debut, push, fait: 'doc', depots: [depot({ runs: [], issues: [], release: { published_at: '2026-12-25T00:00:00Z', assets: [{ name: 'vieux.apk', browser_download_url: 'https://x' }] } })] });
  assert.match(t, /Tests, déploiement … aucun\n- Total : 3 min \(à 15h30\)/);
  assert.match(t, /\*\*CI\*\* : aucune\n\n\*\*APK\*\* : pas de nouvel APK\n\n\*\*Issues\*\* : aucune$/);
});

test('bilan : issue créée pendant la demande, pull request laissée, titre piégé rendu inoffensif', () => {
  const t = bilan({ debut, push, fait: 'x', depots: [depot({ issues: [issue({ number: 9, created_at: '2026-12-26T14:28:00Z', title: 'a](https://mal.example) `b`\n# c' }), issue({ number: 8, pull_request: {} })] })] });
  assert.match(t, /- \[#9\]\(https:\/\/github.com\/o\/r\/issues\/7\) a mal\.example b # c · créée$/);
  assert.doesNotMatch(t, /#8/);
});
