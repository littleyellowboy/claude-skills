// Copie de claude-skills/ci : ne pas modifier dans le projet.
// Audit des dépendances Dart : interroge la base publique OSV (api.osv.dev, écosystème « Pub »)
// pour chaque paquet de pubspec.lock. Échoue s'il y a une vulnérabilité connue ou si l'audit est impossible.
// Usage CI : node scripts/commun/audit-pub.mjs [pubspec.lock]
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const URL_OSV = 'https://api.osv.dev/v1/querybatch';
const TAILLE_MAX = 1_000_000; // octets de réponse acceptés
const NOM = /^[a-z0-9_]{1,64}$/;
const VERSION = /^[0-9A-Za-z.+-]{1,64}$/;

/** Paquets hébergés (pub.dev) de pubspec.lock : [{nom, version}]. Les paquets du SDK sont ignorés. */
export function lirePaquets(texte) {
  const section = texte.split(/^packages:\s*$/m)[1];
  if (!section) throw new Error('pubspec.lock : section packages introuvable');
  const corps = section.split(/^\S/m)[0];
  const paquets = [];
  for (const bloc of corps.split(/^ {2}(?=\S)/m).slice(1)) {
    const nom = bloc.match(/^"?([^":\s]+)"?:/)?.[1];
    const source = bloc.match(/^ {4}source: (\S+)/m)?.[1];
    const version = bloc.match(/^ {4}version: "?([^"\s]+)"?/m)?.[1];
    if (source !== 'hosted') continue;
    if (!NOM.test(nom ?? '') || !VERSION.test(version ?? '')) throw new Error(`pubspec.lock : entrée invalide (${String(nom).slice(0, 64)})`);
    paquets.push({ nom, version });
  }
  return paquets;
}

/** Interroge OSV. Renvoie [{nom, version, ids}] pour les paquets vulnérables. */
export async function auditer(paquets, fetchFn = fetch) {
  if (paquets.length === 0) return [];
  const corps = { queries: paquets.map((p) => ({ package: { name: p.nom, ecosystem: 'Pub' }, version: p.version })) };
  const r = await fetchFn(URL_OSV, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(corps),
    credentials: 'omit',
    signal: AbortSignal.timeout(30_000),
  });
  if (!r.ok) throw new Error(`OSV : réponse HTTP ${r.status}`);
  const texte = await r.text();
  if (texte.length > TAILLE_MAX) throw new Error('OSV : réponse trop grande');
  const donnees = JSON.parse(texte);
  const resultats = donnees?.results;
  if (!Array.isArray(resultats) || resultats.length !== paquets.length) throw new Error('OSV : réponse inattendue');
  const vulnerables = [];
  resultats.forEach((res, i) => {
    const vulns = res?.vulns;
    if (vulns === undefined) return;
    if (!Array.isArray(vulns)) throw new Error('OSV : réponse inattendue');
    if (vulns.length === 0) return;
    const ids = vulns.map((v) => String(v?.id ?? '?').slice(0, 64));
    vulnerables.push({ ...paquets[i], ids });
  });
  return vulnerables;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const fichier = process.argv[2] ?? 'pubspec.lock';
  const paquets = lirePaquets(readFileSync(fichier, 'utf8'));
  const vulnerables = await auditer(paquets);
  if (vulnerables.length) {
    console.error('Dépendances vulnérables :\n' + vulnerables.map((v) => `- ${v.nom} ${v.version} : ${v.ids.join(', ')}`).join('\n'));
    process.exit(1);
  }
  console.log(`Audit OK : ${paquets.length} paquets, aucune vulnérabilité connue.`);
}
