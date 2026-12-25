// Dit si l'appli a changé depuis la dernière Release (dernier tag v1.0.*).
// Copie de claude-skills/ci : ne pas modifier dans le projet.
// Écrit "publier=true|false" et "parcours=true|false" (pour $GITHUB_OUTPUT).
// parcours : faut-il lancer les parcours (e2e) ? Oui si l'appli change, ou si les tests de parcours eux-mêmes
// changent (clé « parcours » de ci.config.json). Sinon, le job lourd est sauté (minutes GitHub, règle du 25/12/2026).
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { lireConfig, correspond } from './config.mjs';

export function doitPublier({ dernierTag, fichiersChanges, manuel, config }) {
  if (manuel || !dernierTag) return true;
  return fichiersChanges.some(correspond(config.appli));
}

export function parcoursALancer({ publier, fichiersChanges, config }) {
  return publier || fichiersChanges.some(correspond(config.parcours));
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const git = (...a) => execFileSync('git', a, { encoding: 'utf8' }).trim();
  let dernierTag = '';
  try { dernierTag = git('describe', '--tags', '--abbrev=0', '--match', 'v1.0.*', 'HEAD'); } catch { /* aucun tag */ }
  const fichiersChanges = dernierTag ? git('diff', '--name-only', dernierTag, 'HEAD').split('\n').filter(Boolean) : [];
  const manuel = process.env.GITHUB_EVENT_NAME === 'workflow_dispatch';
  const config = lireConfig();
  const publier = doitPublier({ dernierTag, fichiersChanges, manuel, config });
  console.log(`publier=${publier}`);
  console.log(`parcours=${parcoursALancer({ publier, fichiersChanges, config })}`);
}
