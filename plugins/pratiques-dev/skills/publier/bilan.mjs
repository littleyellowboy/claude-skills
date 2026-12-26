#!/usr/bin/env node
// Fin de réponse d'une livraison, toujours dans la même forme (26/12/2026, catalog-app #156) : temps mesurés, CI lancées,
// APK, issues créées ou modifiées, avec leurs liens. Lecture seule, par `gh api`. À recopier tel quel dans la réponse.
//   node .claude/skills/publier/bilan.mjs --debut <epoch du prompt> --push <epoch du dernier push> --fait "2 nouveautés, 1 correction" OWNER/REPO [OWNER/REPO…]
import { execFileSync } from 'node:child_process';
import { pathToFileURL } from 'node:url';

const FUSEAU = 'Europe/Paris';
const heure = (s) => new Intl.DateTimeFormat('fr-FR', { timeZone: FUSEAU, hour: 'numeric', minute: '2-digit' }).format(s * 1000).replace(':', 'h');
const duree = (s) => { const m = Math.max(1, Math.round(s / 60)); return m < 60 ? `${m} min` : `${Math.floor(m / 60)} h ${String(m % 60).padStart(2, '0')}`; };
const epoch = (iso) => Date.parse(iso) / 1000;
// Un titre vient de n'importe qui : une ligne, sans rien qui casse le lien, et court.
const court = (t) => { const x = String(t).replace(/^\s*\[v[\d.]+\]\s*/, '').replace(/[a-z]+:\/\//gi, ' ').replace(/[\[\]()<>`*_|\\]/g, ' ').replace(/\s+/g, ' ').trim(); return x.length > 60 ? `${x.slice(0, 59).trimEnd()}…` : x; };
const ETAT = { success: '✅', failure: '❌', cancelled: 'annulée', skipped: 'sautée', timed_out: '❌' };

/** Le bloc, à partir de ce que GitHub répond. `depots` : [{ depot, runs, issues, release }]. */
export function bilan({ debut, push, fait, depots }) {
  const plusieurs = depots.length > 1;
  const nom = (d) => (plusieurs ? `${d.depot.split('/')[1]} ` : '');
  const ci = [], apk = [], issues = [];
  let fin = 0;
  for (const d of depots) {
    // « PC prêt ? » : la question posée au PC avant un envoi, pas une CI.
    for (const r of d.runs.filter((x) => epoch(x.created_at) >= debut && !/^PC prêt/.test(x.name)).reverse()) {
      ci.push(`[${nom(d)}${r.name} #${r.run_number}](${r.html_url}) ${r.status === 'completed' ? ETAT[r.conclusion] || r.conclusion : 'en cours'}`);
      if (r.status === 'completed') fin = Math.max(fin, epoch(r.updated_at));
    }
    if (d.release && epoch(d.release.published_at) >= debut) {
      for (const a of d.release.assets.filter((x) => x.name.endsWith('.apk'))) apk.push(`[${a.name}](${a.browser_download_url})`);
    }
    for (const i of d.issues.filter((x) => !x.pull_request).sort((a, b) => a.number - b.number)) {
      issues.push(`- [${nom(d)}#${i.number}](${i.html_url}) ${court(i.title)} · ${epoch(i.created_at) >= debut ? 'créée' : 'modifiée'}`);
    }
  }
  if (fin < push) fin = 0; // aucune CI finie après le dernier push
  const total = Math.max(fin, push);
  return [
    `**Temps** (prompt à ${heure(debut)})`,
    `- ${fait} … ${duree(push - debut)}`,
    `- Tests, déploiement … ${fin ? duree(fin - push) : 'aucun'}`,
    `- Total : ${duree(total - debut)} (à ${heure(total)})`,
    '',
    `**CI** : ${ci.join(' · ') || 'aucune'}`,
    '',
    `**APK** : ${apk.join(' · ') || 'pas de nouvel APK'}`,
    '',
    issues.length ? '**Issues**' : '**Issues** : aucune',
    ...issues,
  ].join('\n');
}

const api = (chemin, discret = false) => JSON.parse(execFileSync('gh', ['api', chemin], { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024, stdio: ['ignore', 'pipe', discret ? 'ignore' : 'inherit'] }));

function lire(depot, debut) {
  const iso = new Date(debut * 1000).toISOString().slice(0, 19) + 'Z';
  let release = null;
  try { release = api(`repos/${depot}/releases/latest`, true); } catch { /* repo sans Release */ }
  return {
    depot, release,
    runs: api(`repos/${depot}/actions/runs?per_page=100&created=${encodeURIComponent(`>=${iso}`)}`).workflow_runs,
    issues: api(`repos/${depot}/issues?state=all&per_page=100&since=${iso}`),
  };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const args = process.argv.slice(2), o = {}, depots = [];
  while (args.length) { const a = args.shift(); if (a.startsWith('--')) o[a.slice(2)] = args.shift(); else depots.push(a); }
  const debut = Number(o.debut), push = Number(o.push);
  if (!(debut > 0) || !(push >= debut) || !o.fait || !depots.length || depots.some((d) => !/^[\w.-]+\/[\w.-]+$/.test(d))) {
    console.error('Usage : bilan.mjs --debut <epoch> --push <epoch> --fait "…" OWNER/REPO [OWNER/REPO…]');
    process.exit(2);
  }
  console.log(bilan({ debut, push, fait: o.fait, depots: depots.map((d) => lire(d, debut)) }));
}
