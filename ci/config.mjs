// Lecture de ci.config.json (racine du projet) : quels fichiers sont du code, lesquels changent l'appli.
// Une entrée qui finit par « / » est un dossier, sinon un fichier exact.
import { readFileSync } from 'node:fs';

export function lireConfig(chemin = 'ci.config.json') {
  const c = JSON.parse(readFileSync(chemin, 'utf8'));
  for (const cle of ['code', 'appli']) {
    if (!Array.isArray(c[cle]) || !c[cle].every((e) => typeof e === 'string' && e.length > 0 && e.length < 200)) {
      throw new Error(`ci.config.json : « ${cle} » doit être une liste de chemins`);
    }
  }
  if (c.parcours !== undefined && !(Array.isArray(c.parcours) && c.parcours.every((e) => typeof e === 'string' && e.length > 0 && e.length < 200))) throw new Error('ci.config.json : « parcours » doit être une liste de chemins');
  if (c.nouveautes !== undefined && !['appli', 'code'].includes(c.nouveautes)) throw new Error('ci.config.json : « nouveautes » vaut appli ou code');
  if (c.ecriture !== undefined && !(Array.isArray(c.ecriture) && c.ecriture.every((e) => /^[a-z0-9_-]+$/.test(e)))) throw new Error('ci.config.json : « ecriture » = noms de jobs');
  if (c.dureeMax !== undefined && !(Number.isInteger(c.dureeMax) && c.dureeMax >= 1 && c.dureeMax <= 120)) throw new Error('ci.config.json : « dureeMax » = minutes, de 1 à 120');
  return { nouveautes: 'appli', ecriture: ['release', 'journal'], dureeMax: 30, parcours: ['tests/e2e/', 'integration_test/', 'test_driver/'], ...c };
}

/** Fonction qui dit si un fichier correspond à une des entrées. */
export const correspond = (entrees) => (f) => entrees.some((e) => (e.endsWith('/') ? f.startsWith(e) : f === e));
