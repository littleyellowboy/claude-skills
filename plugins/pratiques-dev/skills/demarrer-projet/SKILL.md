---
name: demarrer-projet
description: Démarrer un nouveau projet selon les pratiques maison (CLAUDE.md complet, structure, README développeurs, docs/DOCUMENTATION.md, NOUVEAUTES.md, NAVIGATION.md, tests unitaires et parcours, CI GitHub Actions, étiquettes d'issues, revue de sécurité), ou vérifier et mettre à niveau un projet existant qui ne se comporte pas comme prévu en comparant son CLAUDE.md au modèle. À utiliser pour « nouveau projet », « initialiser le repo », « mettre le projet aux normes », « vérifier le CLAUDE.md ».
---

# Démarrer (ou mettre à niveau) un projet

Les modèles sont dans `modeles/` (à côté de ce fichier). Claude ne lit que le `CLAUDE.md` du repo sur lequel il travaille : c'est lui qui doit porter toutes les règles, **en version complète**.

## A. Nouveau projet
Recueillir (demander ce qui manque, en une seule question courte) : description en une phrase, `owner/repo`, plateforme (site, appli Android…), identifiant d'appli, données externes ou non, interface ou non.

1. **`CLAUDE.md`** : copier `modeles/CLAUDE.modele.md` à la racine, remplacer tous les `<…>`, supprimer **seulement** ce qui ne s'applique pas (ex. « Hors ligne d'abord » pour un site, « Mobile » sans appli Android, données de référence sans données externes). Ne rien condenser.
2. **Skills dans le projet** : si `.claude/skills/` ne contient pas encore ces skills, les copier depuis le repo public `littleyellowboy/claude-skills` (`git clone --depth 1`, puis son `scripts/copier-dans-projet.sh` avec le chemin du projet). Les sessions cloud ne chargent que les skills commités dans le projet.
3. **Structure du repo** + **`README.md` pour développeurs** (structure, commandes, CI).
4. **Interface** (s'il y en a une) : appliquer la charte commune (skill `charte-ui`) dès le départ ; demander à l'utilisateur l'accent de l'appli et l'ajouter à la table de la charte.
5. **Docs** : `docs/DOCUMENTATION.md` (depuis `modeles/DOCUMENTATION.modele.md`), `docs/NOUVEAUTES.md`, et `docs/NAVIGATION.md` s'il y a une interface.
6. **Tests** : `tests/unit/`, `tests/e2e/` avec `outils.js`, `tests/fixtures/`, scripts npm (skill `tests`).
7. **CI** avec les scripts communs (`ci.config.json`, puis la copie des skills apporte `scripts/commun/`) selon l'architecture du skill `publier`, sécurisée selon le skill `revue-securite` (point 6), avec `tests/unit/ci.test.js`.
8. **Étiquettes et formulaire d'issues** : copier `modeles/issue-demande.yml` dans `.github/ISSUE_TEMPLATE/demande.yml`, puis créer les étiquettes :
   ```sh
   for l in "feat:0e8a16:Nouvelle feature" "fix:d73a4a:Bug fixes" "dev:5319e7:" "à valider:fbca04:À tester par moi" "besoin de précisions:b60205:Une réponse ou une décision de l'utilisateur est nécessaire" "en cours:27abdd:"; do
     IFS=: read -r nom couleur desc <<< "$l"
     gh api repos/OWNER/REPO/labels -f name="$nom" -f color="$couleur" -f description="$desc" || true
   done
   ```
9. **Revue de sécurité** de l'ensemble, notée dans le journal.
   Nouvelle appli : l'ajouter à l'architecture globale (skill `traiter-demande`, étape « Architecture globale »).
10. Publier (skill `publier`) et répondre court, en français, dans la forme exacte du skill `publier`.

Ensuite : une issue par demande (skill `traiter-demande`).

## B. Projet existant qui ne répond pas comme prévu
1. Lire son `CLAUDE.md` et le comparer **section par section** à `modeles/CLAUDE.modele.md`.
2. Écarts habituels à chercher :
   - fichier absent ;
   - ancienne version condensée ;
   - réponse sans la forme exacte du skill `publier` (bloc fait à la main au lieu de `bilan.mjs`) ;
   - revue de sécurité sans ses 7 points ;
   - pas de règle « attendre la Release » avant de répondre ;
   - pas de `.claude/skills/` avec ces skills (ou copie ancienne : voir `.claude/skills/SOURCE.md`) ;
   - pas de règle « mettre à jour les skills » en début d'intervention ;
   - interface pas encore alignée sur la charte commune (skill `charte-ui`).
3. Résumer les écarts à l'utilisateur (liste courte), puis, avec son accord, mettre le `CLAUDE.md` à niveau en gardant ce qui est propre au projet (identifiant, clés de stockage, accords donnés, choix validés).
4. Vérifier aussi : `docs/DOCUMENTATION.md`, `docs/NOUVEAUTES.md`, `scripts/commun/doc-check.mjs`, étiquettes (dont « en cours »), formulaire d'issue `.github/ISSUE_TEMPLATE/demande.yml`, CI.
