#!/usr/bin/env node
// Où en est Claude, noté sur l'issue de la demande, pour le tableau de bord de l'utilisateur
// (règle du 29/12/2026). Claude le lance lui-même : rien ne tourne tout seul.
//   node .claude/skills/traiter-demande/etape.mjs OWNER/REPO N "Tests"   → étiquette « en cours » + étape et heure ; retire « à valider »
//                                                  et « besoin de précisions » : une demande reprise n'attend plus l'utilisateur (30/12/2026)
//   node .claude/skills/traiter-demande/etape.mjs OWNER/REPO N fin       → retire les deux (tout est fini)
//   node .claude/skills/traiter-demande/etape.mjs OWNER/REPO N fin OWNER/REPO2 M "Lecture"
//                                                → note d'abord la demande suivante, puis retire les deux ici
// L'étape est une ligne cachée en haut du corps de l'issue. Repo public : jamais de détail privé dans l'étape.
import { execFileSync } from 'node:child_process';
import { pathToFileURL } from 'node:url';

const LIGNE = /^<!-- etape: [^\n]*-->\n?/gm;
export const valide = (depot, numero, etape) => /^\w[\w.-]*\/[\w.-]*\w[\w.-]*$/.test(depot || '') && /^[1-9]\d{0,6}$/.test(numero || '') && /^[^\n|<>]{1,40}$/.test(etape || '');
/** Corps de l'issue avec la nouvelle étape, ou sans étape si elle est nulle. Le reste ne bouge pas. */
export function corpsAvec(corps, etape, maintenant) {
  const reste = String(corps || '').replace(/\r/g, '').replace(LIGNE, '');
  return etape ? `<!-- etape: ${etape} | ${new Date(maintenant).toISOString().replace(/\.\d+Z$/, 'Z')} -->\n${reste}` : reste;
}
const gh = (chemin, methode, corps) => JSON.parse(execFileSync('gh', ['api', chemin, ...(methode ? ['-X', methode, '--input', '-'] : [])], { encoding: 'utf8', input: corps ? JSON.stringify(corps) : undefined, maxBuffer: 2e7 }) || 'null');

/** Ce qu'il y a à faire, dans l'ordre : la demande suivante d'abord, pour que le tableau de bord ne soit jamais vide entre deux. */
export function lireDemande(mots) {
  const [depot, numero, etape, ...suite] = mots;
  if (!valide(depot, numero, etape)) return null;
  if (!suite.length) return [[depot, numero, etape]];
  const memeIssue = suite[0] === depot && suite[1] === numero;
  return etape === 'fin' && suite.length === 3 && valide(...suite) && suite[2] !== 'fin' && !memeIssue ? [suite, [depot, numero, etape]] : null;
}
/** Étiquettes après l'étape : reprise → « en cours » seule marque de suivi ; finie → sans « en cours », le reste tel quel. */
export function etiquettes(noms, fin) {
  const retirees = fin ? ['en cours'] : ['en cours', 'à valider', 'besoin de précisions'];
  const reste = noms.filter((n) => !retirees.includes(n));
  return fin ? reste : [...reste, 'en cours'];
}
function noter([depot, numero, etape]) {
  const base = `repos/${depot}/issues/${numero}`;
  const i = gh(base);
  const fin = etape === 'fin';
  gh(base, 'PATCH', { body: corpsAvec(i.body, fin ? null : etape, Date.now()), labels: etiquettes(i.labels.map((l) => l.name), fin) });
  console.log(`${depot}#${numero} : ${fin ? 'terminé' : etape}`);
}

if (import.meta.url === pathToFileURL(process.argv[1] || '').href) {
  const demande = lireDemande(process.argv.slice(2));
  if (!demande) { console.error('Usage : etape.mjs OWNER/REPO N "Étape" | fin [OWNER/REPO2 M "Étape"] (40 caractères au plus)'); process.exit(1); }
  demande.forEach(noter);
  if (demande.length === 1 && demande[0][2] === 'fin') console.log('Encore du travail, même une recherche ? Noter tout de suite la suivante : sinon le tableau de bord croit que rien ne tourne.');
}
