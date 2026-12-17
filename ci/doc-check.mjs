// Contrôle de la doc : du code change sans doc à jour → échec.
// Copie de claude-skills/ci : ne pas modifier dans le projet.
// Usage CI : node scripts/commun/doc-check.mjs <sha avant> [sha après = HEAD]
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { lireConfig, correspond } from './config.mjs';

const ARBRE_VIDE = '4b825dc642cb6eb9a060e54bf8d69288fbee4904';
const DOC = 'docs/DOCUMENTATION.md';
const NOUV = 'docs/NOUVEAUTES.md';

/**
 * @param {{fichiers: string[], lignesAjouteesDoc: string[], messages: string[], config: object}} e
 * @returns {string[]} problèmes (vide = OK)
 */
export function verifier({ fichiers, lignesAjouteesDoc, messages, config }) {
  if (messages.some((m) => m.includes('[sans-doc]'))) return [];
  const estCode = correspond([...config.code, ...config.appli]);
  if (!fichiers.some(estCode)) return [];
  const p = [];
  if (!fichiers.includes(DOC)) p.push(`${DOC} non mis à jour`);
  if (!lignesAjouteesDoc.some((l) => /Revue de sécurité\s*:/.test(l))) p.push('pas de nouvelle ligne « Revue de sécurité : … » dans le journal');
  const exigeNouv = config.nouveautes === 'code' || fichiers.some(correspond(config.appli));
  if (exigeNouv && !fichiers.includes(NOUV)) p.push(`${NOUV} non mis à jour`);
  return p;
}

const git = (...a) => execFileSync('git', a, { encoding: 'utf8', maxBuffer: 64 << 20 });

/** Commit de départ : celui donné s'il existe, sinon le parent, sinon l'arbre vide. */
function depart(avant) {
  if (avant && /^[0-9a-f]{40}$/.test(avant) && !/^0+$/.test(avant)) {
    try { git('cat-file', '-e', `${avant}^{commit}`); return avant; } catch { /* inconnu (push forcé) */ }
  }
  try { return git('rev-parse', 'HEAD~1').trim(); } catch { return ARBRE_VIDE; }
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const avant = depart(process.argv[2]);
  const apres = process.argv[3] ?? 'HEAD';
  const fichiers = git('diff', '--name-only', avant, apres).split('\n').filter(Boolean);
  const lignesAjouteesDoc = git('diff', avant, apres, '--', DOC).split('\n').filter((l) => l.startsWith('+') && !l.startsWith('+++'));
  const messages = avant === ARBRE_VIDE ? [git('log', '--format=%B', apres)] : git('log', '--format=%B%x00', `${avant}..${apres}`).split('\0');
  const problemes = verifier({ fichiers, lignesAjouteesDoc, messages, config: lireConfig() });
  if (problemes.length) { console.error('Doc incomplète :\n- ' + problemes.join('\n- ')); process.exit(1); }
  console.log('Doc OK');
}
