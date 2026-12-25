---
name: publier
description: Commit, push sur main, attente de la CI GitHub Actions jusqu'à la Release, lecture des journaux d'échec (branche ci-log), et bloc de durées mesurées en fin de réponse. Décrit aussi l'architecture de CI attendue (jobs parallèles doc/unit/e2e/build, Release vX.Y.Z tirée des Conventional Commits, pas de Release inutile). À utiliser à chaque livraison, pour vérifier une livraison précédente, ou pour créer ou modifier la CI.
---

# Publier

## Commit et push
- **Une seule branche : `main`** (projet solo ; seules exceptions, les branches techniques `ci-log` et `captures`, jamais fusionnées). Pas de pull request : elles doublaient l'attente sans apporter de sécurité, puisque main ne publie que si tous les tests passent. (Si le `CLAUDE.md` du repo ou l'environnement imposent une autre branche, ils priment.)
- Avant : `npm run check && npm run test:unit`.
- Message **Conventional Commits** en français (règle du 22/12/2026) : `type(portée facultative): ce qui change pour l'utilisateur`, puis `Refs #N`. Types : `feat` (nouveauté), `fix` (correction), `docs`, `test`, `ci`, `refactor`, `perf`, `style`, `chore` ; `!` après le type (`feat!:`) ou une ligne `BREAKING CHANGE: …` pour un changement cassant (sauvegarde que l'ancienne version ne relit plus, fonction retirée). Plusieurs demandes dans un push : un commit par type, ou le type le plus fort en titre. Jamais de mot-clé qui ferme l'issue (`Fixes`, `Closes`).
- **Version sémantique** de la Release, tirée des commits depuis la dernière Release : cassant → majeure (2.0.0), `feat` → mineure (1.1.0), le reste → correctif (1.0.74). Les anciennes `v1.0.N` restent ; la suivante part de la plus haute.
- **Regrouper** plusieurs demandes dans un même push. Doc seule : `[skip ci]`.
- Noter l'heure du push : `date +%s > /tmp/t_push`.

## Attendre la Release (avant de répondre)
```sh
SHA=$(git rev-parse HEAD)
gh api repos/OWNER/REPO/commits/$SHA/check-runs \
  --jq '.check_runs[] | [.name, .status, .conclusion, .started_at, .completed_at] | @tsv'
gh api repos/OWNER/REPO/releases/latest --jq '[.tag_name, .published_at] | @tsv'
# Lien de téléchargement direct de l'APK (s'il y en a un) :
gh api repos/OWNER/REPO/releases/latest --jq '.assets[] | select(.name | endswith(".apk")) | .browser_download_url'
```
- Relancer la lecture des check-runs jusqu'à ce que tous soient `completed` (~2–3 min). **La Release prouve que tout a réussi.**
- **Job en échec** : lire d'abord le **journal complet du job**, qui contient aussi les étapes des actions (ex. démarrage d'un émulateur) :
  ```sh
  J=$(gh api repos/OWNER/REPO/actions/runs/RUN_ID/jobs --jq '.jobs[] | select(.conclusion=="failure") | .id')
  gh api repos/OWNER/REPO/actions/jobs/$J/logs | grep -n -i "error\|fatal\|fail" | head
  ```
  À défaut, chaque job en échec pousse son journal sur la branche `ci-log` (`info.txt` dit quel job) : `git fetch origin ci-log && git show FETCH_HEAD:info.txt`. (Règle du 17/12/2026 : le journal complet a montré la vraie cause d'un échec, absente de `ci-log`.)
  Corriger et repousser **dans la même intervention**.
- **Nouvel APK publié** : donner dans la réponse le **lien de téléchargement direct** de l'APK (`browser_download_url`, de la forme `https://github.com/OWNER/REPO/releases/download/vX.Y.Z/<appli>-vX.Y.Z.apk`), pour que l'utilisateur le télécharge depuis son téléphone. Le lien vient de la Release elle-même, jamais reconstruit à la main. Pas de nouvel APK (pas de Release) : le dire. (Règle du 12/12/2026.)
- Puis mettre à jour l'issue (« Ce que j'ai fait », « Tests », « Captures », « Version » : skill `traiter-demande`) et **mettre la version dans son titre** : `[vX.Y.Z] Titre` (une version plus récente remplace l'ancienne : `[v1.0.M] Titre`). Les notes de la Release renvoient à chaque issue (skill `documentation`). (Règle du 15/12/2026.)

## Pas vérifié (fin de chaque réponse qui livre)
Juste avant le bloc de durées, une ligne **« Pas vérifié : … »** : ce qui n'a pas été vérifié (ex. pas testé sur téléphone, rendu sur iOS non vu) et les risques restants, en une ou deux lignes ; « Pas vérifié : rien » si tout l'a été. (Règle du 16/12/2026, idée reprise de ponytail.)

## Bloc de durées (fin de chaque réponse qui livre)
Temps **mesurés**, jamais estimés : `/tmp/t0` (début), `/tmp/t_push`, `started_at` / `completed_at` des check-runs, `published_at` de la Release.

```
Prompt à 15h27 :
3 nouveautés, 2 corrections … 3 min
Tests, déploiement … 2 min
Total : 5 min (à 15h32)
```
- Première ligne = début → push ; deuxième = push → `published_at` ; total = début → `published_at`. Heures en heure locale de l'utilisateur.
- La réponse part **après** la publication : version et total toujours dans la même réponse.
- Sans Release (tests ou doc seuls) : « Tests, déploiement » = jusqu'à la fin des jobs de `main`.

## Architecture de la CI (`.github/workflows/`)
À chaque push sur `main` :
- **controles** (un seul job, ~1 min) : décision (`scripts/commun/appli-changee.mjs` → `publier`, `parcours`), doc (`scripts/commun/doc-check.mjs`), syntaxe, unitaires, `npm audit`.
- Puis, **en parallèle et seulement si besoin** : **e2e** si `parcours == 'true'` (parcours ; appli Android : sur émulateur, skill `tests`), **build** si `publier == 'true'` (ex. APK signé + vérification du certificat de signature contre l'empreinte attendue).
- **Économie des minutes GitHub Actions** (règle du 25/12/2026 ; repos privés, quota de minutes commun à tous les projets ; chaque job est décompté à la minute supérieure) :
  - **pas de petit job séparé** : les contrôles rapides (doc, syntaxe, unitaires, audit, décision) vont dans le seul job `controles` ;
  - **jobs lourds** (parcours, émulateur, build, signature) **sautés au niveau du job** (`if: needs.controles.outputs.…`) quand l'appli n'a pas changé (`parcours` vaut aussi `true` si les tests de parcours changent : clé `parcours` de `ci.config.json`) ;
  - **un push remplace le run en cours** : `concurrency: { group: ci-${{ github.ref }}, cancel-in-progress: true }` (le dernier push contient tout) ; la release exige que tous les jobs dont elle dépend aient réussi ou soient sautés, jamais annulés.
- **release** : attend tous les jobs, puis publie la Release `vX.Y.Z` (version sémantique calculée par un script du projet à partir des messages de commit depuis le dernier tag) avec la section du haut de `docs/NOUVEAUTES.md` (le build a déposé l'artefact, gardé 1 jour).
- **Pas de Release** quand seuls les tests ou la doc changent (script qui compare au dernier tag les fichiers qui changent vraiment l'appli) ; un lancement à la main publie toujours.
- **Journal d'échec** (job `journal`, `if: failure()`) : chaque job en échec pousse son journal sur la branche `ci-log` avec `info.txt`.
- Sécurité de la CI (skill `revue-securite`, point 6) vérifiée par un test unitaire `tests/unit/ci.test.js` (avec `scripts/commun/ci-check.mjs`), avec mutations.
- **Scripts de CI communs** (règle du 17/12/2026) : `doc-check`, `appli-changee`, `ci-check`, `audit-pub` (Dart) vivent dans `ci/` de `claude-skills`, avec leurs tests. Ils sont copiés dans `scripts/commun/` du projet **avec les skills**, au début de chaque intervention, dès que le projet a un `ci.config.json` (réglages propres : `code` et `appli` = listes de dossiers `x/` ou fichiers exacts ; `nouveautes` = `appli` ou `code` ; `ecriture` = jobs qui ont le droit d'écrire). Ne jamais les modifier dans le projet : corriger `claude-skills/ci`, puis la copie suit. Projet qui a encore ses propres scripts : le passer aux scripts communs à sa prochaine intervention sur la CI.

## Signature des APK Android (noms communs à toutes les applis)
Une clé fixe par appli, pour que chaque version s'installe **par-dessus** la précédente (une autre clé = « appli non installée », il faut désinstaller). Mêmes noms partout (règle de l'utilisateur du 14/12/2026, reprise de Quests) :
| Quoi | Nom |
|---|---|
| Secret GitHub : keystore PKCS12 en base64 | `KEYSTORE_B64` |
| Secret GitHub : mot de passe (keystore et clé, le même) | `KEYSTORE_PASSWORD` |
| Variable d'environnement du build : chemin du keystore décodé | `KEYSTORE_FILE` (`$RUNNER_TEMP/release.jks`) |
| Variable d'environnement du build : mot de passe | `KEYSTORE_PASSWORD` |
| Empreinte SHA-256 attendue du certificat (publique, commitée) | `signature-sha256.txt` (`android/` s'il est dans le dépôt, sinon à la racine) |

- Les secrets ne servent qu'au job build, en variables d'environnement ; jamais affichés (pas d'`echo`, pas de `set -x`) ; le keystore est décodé dans `$RUNNER_TEMP` (`tr -d ' \r\n' | base64 -d`) et supprimé après le build. Gradle lit `KEYSTORE_FILE` et `KEYSTORE_PASSWORD` dans l'environnement : jamais de mot de passe dans un fichier.
- Après le build : `apksigner verify --print-certs`, tous les signataires doivent avoir l'empreinte de `signature-sha256.txt`, sinon échec.
- Nouvelle clé : la générer hors du dépôt (`keytool -genkeypair -storetype PKCS12 -keyalg RSA -keysize 4096`, alias = nom de l'appli), la remettre à l'utilisateur (copie de secours + les 2 secrets à ajouter : Claude ne peut pas écrire les secrets), puis l'effacer. Ne **jamais** la changer ensuite (skill `donnees-utilisateur`).
- Applis : Quests et Live Translate suivent ces noms ; catolog utilise encore `CATOLOG_KEYSTORE_B64`, `CATOLOG_KEYSTORE_PASSWORD`, `CATOLOG_KEY_PASSWORD` (à aligner avec l'utilisateur : il doit recréer les secrets sous les nouveaux noms).

Ce qui a fait gagner du temps : e2e en parallèle (4 min 30 → 1 min 30), build en parallèle des tests, pas de pull request, pas de Release inutile, tests rapides seulement en local, une seule doc, demandes regroupées.
