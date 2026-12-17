// Dit si l'appli a changé depuis la dernière Release (dernier tag v1.0.*).
// Copie de claude-skills/ci : ne pas modifier dans le projet.
// Écrit "publier=true|false" (pour $GITHUB_OUTPUT).
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { lireConfig, correspond } from './config.mjs';

export function doitPublier({ dernierTag, fichiersChanges, manuel, config }) {
  if (manuel || !dernierTag) return true;
  return fichiersChanges.some(correspond(config.appli));
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const git = (...a) => execFileSync('git', a, { encoding: 'utf8' }).trim();
  let dernierTag = '';
  try { dernierTag = git('describe', '--tags', '--abbrev=0', '--match', 'v1.0.*', 'HEAD'); } catch { /* aucun tag */ }
  const fichiersChanges = dernierTag ? git('diff', '--name-only', dernierTag, 'HEAD').split('\n').filter(Boolean) : [];
  const manuel = process.env.GITHUB_EVENT_NAME === 'workflow_dispatch';
  console.log(`publier=${doitPublier({ dernierTag, fichiersChanges, manuel, config: lireConfig() })}`);
}
