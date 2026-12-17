// Règles de sécurité d'un workflow GitHub Actions (skill revue-securite, point 6).
// Copie de claude-skills/ci : ne pas modifier dans le projet. Utilisé par le test ci du projet.
export function problemesCI(texte, { ecriture = ['release', 'journal'], dureeMax = 30 } = {}) {
  const p = [];
  const lignes = texte.split('\n');
  if (!/^permissions:\s*\{\}\s*$/m.test(texte)) p.push('permissions: {} manquant au niveau du workflow');
  if (/pull_request_target/.test(texte)) p.push('pull_request_target interdit');
  if (/\bnpm (install|i)\b/.test(texte)) p.push('npm install interdit (utiliser npm ci)');
  if (/\beval\b/.test(texte)) p.push('eval interdit');
  for (const m of texte.matchAll(/npx\b[^\n]*/g)) {
    if (!/npx --yes [a-z@\/-]+@\d+\.\d+\.\d+\s/.test(m[0] + ' ')) p.push(`npx sans version exacte : ${m[0].trim()}`);
  }
  if (/npx\b/.test(texte) && !/npm_config_ignore_scripts:\s*'?true'?/.test(texte)) p.push('npx sans npm_config_ignore_scripts');
  lignes.forEach((l, i) => {
    const m = l.match(/^\s*(?:-\s*)?uses:\s*(\S+)(.*)$/);
    if (!m) return;
    if (m[1].startsWith('./')) return; // action locale du repo
    if (!/@[0-9a-f]{40}$/.test(m[1])) p.push(`ligne ${i + 1} : action non épinglée par SHA (${m[1]})`);
    else if (!/#\s*v\d/.test(m[2])) p.push(`ligne ${i + 1} : version en commentaire manquante`);
    if (/actions\/checkout@/.test(m[1])) {
      const bloc = lignes.slice(i + 1, i + 6).join('\n');
      if (!/persist-credentials:\s*false/.test(bloc)) p.push(`ligne ${i + 1} : checkout sans persist-credentials: false`);
    }
  });
  const jobs = texte.split(/^jobs:\s*$/m)[1] || '';
  const noms = [...jobs.matchAll(/^ {2}([a-z0-9_-]+):\s*$/gm)].map((m) => m[1]);
  for (const nom of noms) {
    const bloc = jobs.split(new RegExp(`^ {2}${nom}:\\s*$`, 'm'))[1].split(/^ {2}[a-z0-9_-]+:\s*$/m)[0];
    if (!/^ {4}permissions:/m.test(bloc)) p.push(`job ${nom} : permissions non déclarées`);
    // Durée bornée : un processus pendu (navigateur, émulateur…) ne consomme pas 6 h de minutes GitHub.
    const duree = bloc.match(/^ {4}timeout-minutes: (\d+)\s*$/m);
    if (!duree || Number(duree[1]) < 1 || Number(duree[1]) > dureeMax) p.push(`job ${nom} : timeout-minutes (1 à ${dureeMax}) manquant`);
    if (/:\s*write/.test(bloc) && !ecriture.includes(nom)) p.push(`job ${nom} : droit d'écriture non nécessaire`);
  }
  if (noms.length === 0) p.push('aucun job trouvé');
  return p;
}
