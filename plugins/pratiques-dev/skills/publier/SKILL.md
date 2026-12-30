---
name: publier
description: Commit, push sur main avec une PR fusionnée par issue, attente de la CI GitHub Actions jusqu'à la Release, lecture des journaux d'échec (branche ci-log), et forme exacte de la réponse à l'utilisateur (questions, fait, à toi, temps mesurés, liens des CI, de l'APK et des issues). Décrit aussi l'architecture de CI attendue (jobs parallèles doc/unit/e2e/build, Release vX.Y.Z tirée des Conventional Commits, pas de Release inutile). À utiliser à chaque livraison, pour vérifier une livraison précédente, ou pour créer ou modifier la CI.
---

# Publier

## Commit et push
- **Une seule branche : `main`** (projet solo ; seules exceptions, les branches techniques `ci-log` et `captures`, jamais fusionnées). On pousse sur `main`, sans attendre de relecture. (Si le `CLAUDE.md` du repo ou l'environnement imposent une autre branche, ils priment.)
- Avant : `npm run check && npm run test:unit`.
- Message **Conventional Commits** en français (règle du 22/12/2026) : `type(portée facultative): ce qui change pour l'utilisateur`, puis `Refs #N`. Types : `feat` (nouveauté), `fix` (correction), `docs`, `test`, `ci`, `refactor`, `perf`, `style`, `chore` ; `!` après le type (`feat!:`) ou une ligne `BREAKING CHANGE: …` pour un changement cassant : **seulement quand les données ou une sauvegarde d'avant ne peuvent plus être relues**. Une fonction retirée est un `feat` sans `!` (règle du 30/12/2026). Plusieurs demandes dans un push : un commit par type, ou le type le plus fort en titre. Jamais de mot-clé qui ferme l'issue (`Fixes`, `Closes`).
- **Version sémantique** de la Release, tirée des commits depuis la dernière Release : cassant → majeure (2.0.0), `feat` → mineure (1.1.0), le reste → correctif (1.0.74). Les anciennes `v1.0.N` restent ; la suivante part de la plus haute.
- **Une PR par issue, pour voir le code qui a bougé** (règle du 29/12/2026 : « tu créé des PRs, que tu les merges, et qu'elle soit mentionné dans les issues ; tu push sur main comme d'hab »). Un commit par issue, puis, **à la place de `git push`** :
  ```sh
  node .claude/skills/publier/pr-issue.mjs OWNER/REPO --issue N
  ```
  Le script ouvre la PR, pousse le même commit sur `main` (GitHub marque alors la PR fusionnée) et écrit le lien dans la section « Code » de l'issue. Branche de passage : `claude/pr`, toujours la même. Il n'attend rien de plus : la CI part de `main`, comme avant. Envoi refusé (verrou du PC, `main` qui a bougé) : corriger, relancer la même commande.
  - **Plusieurs issues** : un commit chacune, le script une fois par commit, dans l'ordre (`--commit <sha>`). `[skip ci]` dans tous sauf le dernier, qui doit toucher le code de l'appli : une seule CI. Code impossible à séparer : une seule PR, avec plusieurs `--issue`.
  - Commit déjà sur `main`, ou retouche sans issue : pas de PR, lien du commit dans l'issue s'il y en a une.
- **Regrouper** plusieurs demandes dans une même livraison. Doc seule : `[skip ci]`.
- Noter l'heure du push : `date +%s > /tmp/t_push`.

## Attendre la Release (avant de répondre)
```sh
SHA=$(git rev-parse HEAD)
gh api repos/OWNER/REPO/commits/$SHA/check-runs \
  --jq '.check_runs[] | [.name, .status, .conclusion, .started_at, .completed_at] | @tsv'
gh api repos/OWNER/REPO/releases/latest --jq '[.tag_name, .published_at] | @tsv'
```
- Relancer la lecture des check-runs jusqu'à ce que tous soient `completed` (~2–3 min). **La Release prouve que tout a réussi.**
- **Job en échec** : lire d'abord le **journal complet du job**, qui contient aussi les étapes des actions (ex. démarrage d'un émulateur) :
  ```sh
  J=$(gh api repos/OWNER/REPO/actions/runs/RUN_ID/jobs --jq '.jobs[] | select(.conclusion=="failure") | .id')
  gh api repos/OWNER/REPO/actions/jobs/$J/logs | grep -n -i "error\|fatal\|fail" | head
  ```
  À défaut, chaque job en échec pousse son journal sur la branche `ci-log` (`info.txt` dit quel job) : `git fetch origin ci-log && git show FETCH_HEAD:info.txt`. (Règle du 17/12/2026 : le journal complet a montré la vraie cause d'un échec, absente de `ci-log`.)
  Corriger et repousser **dans la même intervention**.
- Puis mettre à jour l'issue (« Ce que j'ai fait », « Tests », « Captures », « Version » : skill `traiter-demande`) et **mettre la version dans son titre** : `[vX.Y.Z] Titre` (une version plus récente remplace l'ancienne : `[v1.0.M] Titre`). Les notes de la Release renvoient à chaque issue (skill `documentation`). (Règle du 15/12/2026.)

## Forme de la réponse (toujours la même, à chaque livraison)
Règle du 26/12/2026 (« j'aimerais que tu me répondes exactement toujours de la même façon », « assez compacte »). Ces parties, dans cet ordre, avec ces titres, et rien d'autre :

```
**<Appli> vX.Y.Z publiée** (ou : **<Appli> : rien de publié**, ou : **<Appli> : échec**, et pourquoi en une phrase)

**Tes questions**
- la réponse, une ou deux phrases par question

**Fait**
- ce qui change pour l'utilisateur, une ligne par demande ([#N](lien))

**À toi**
- ce qu'il doit tester, faire ou décider, une ligne par action ([#N](lien))

**Pas vérifié** : une ligne

**Temps** (prompt à 15h27)
- 2 nouveautés, 1 correction … 3 min
- Tests, déploiement … 2 min
- Total : 5 min (à 15h32)

**CI** : [CI #104](lien) ✅ · [CI #105](lien) ❌

**APK** : [appli-vX.Y.Z.apk](lien)

**Issues**
- [#12](lien) Titre court · créée
- [#14](lien) Titre court · modifiée
```

- **De « Temps » à la fin : ne pas l'écrire à la main.** Le script de ce skill le produit, avec les temps mesurés et les vrais liens ; le recopier tel quel :
  ```sh
  node .claude/skills/publier/bilan.mjs --debut $(cat /tmp/t0) --push $(cat /tmp/t_push) --fait "2 nouveautés, 1 correction" OWNER/REPO [OWNER/AUTRE-REPO…]
  ```
  Donner tous les repos touchés. Le lancer après la publication **et** après la mise à jour des issues. `/tmp/t0` = heure du prompt, `/tmp/t_push` = dernier push.
- « Tes questions » : seulement s'il en a posé. « À toi » vide : « **À toi** : rien ». Les autres parties sont toujours là, même vides (« aucune », « rien », « pas de nouvel APK »).
- « Pas vérifié » : ce qui n'a pas été vérifié (ex. pas testé sur téléphone) et les risques restants, ou « rien ». (Règle du 16/12/2026.)
- **CI** : toutes celles lancées pendant la demande, échecs compris (un ❌ corrigé ensuite se dit dans « Pas vérifié » ou « Fait »). La question posée au PC (« PC prêt ? ») n'en est pas une.
- **APK** : lien de téléchargement direct pris dans la Release (`browser_download_url`), jamais reconstruit.
- Plusieurs applis livrées : une ligne de titre par appli, puis les mêmes parties, communes.
- Compact : 15 lignes au plus avant « Temps », pas de détail technique, pas de récit. Les détails vont dans les issues.
- La réponse part **après** la publication. Réponse sans livraison (question, avis) : pas ce format, juste la réponse, courte.

## Architecture de la CI (`.github/workflows/`)
À chaque push sur `main` :
- **controles** (un seul job, ~1 min) : décision (`scripts/commun/appli-changee.mjs` → `publier`, `parcours`), doc (`scripts/commun/doc-check.mjs`), syntaxe, unitaires, `npm audit`.
- Puis, **en parallèle et seulement si besoin** : **e2e** si `parcours == 'true'` (parcours ; appli Android : sur émulateur, skill `tests`), **build** si `publier == 'true'` (ex. APK signé + vérification du certificat de signature contre l'empreinte attendue).
- **Économie des minutes GitHub Actions** (règle du 25/12/2026 ; repos privés, quota de minutes commun à tous les projets ; chaque job est décompté à la minute supérieure) :
  - **pas de petit job séparé** : les contrôles rapides (doc, syntaxe, unitaires, audit, décision) vont dans le seul job `controles` ;
  - **jobs lourds** (parcours, émulateur, build, signature) **sautés au niveau du job** (`if: needs.controles.outputs.…`) quand l'appli n'a pas changé (`parcours` vaut aussi `true` si les tests de parcours changent : clé `parcours` de `ci.config.json`) ;
  - **un push remplace le run en cours** : `concurrency: { group: ci-${{ github.ref }}, cancel-in-progress: true }` (le dernier push contient tout) ; la release exige que tous les jobs dont elle dépend aient réussi ou soient sautés, jamais annulés ;
  - **pas de CI sur les pull requests** (règle du 29/12/2026 : « ça fait doublons ? on garde que sur main ») : la PR de chaque issue est fusionnée tout de suite avec le même commit que `main`, déjà testé par le run de `main` ; déclencheurs `push` (sur `main`) et `workflow_dispatch` seulement.
- **PC ou GitHub** (règle du 26/12/2026 ; repos privés seulement) : avant chaque push qui lance la CI, `node scripts/pc.mjs` ; `pc` → ajouter `[pc]` au titre du dernier commit, `mobile` → rien, `occupé` → attendre. Un verrou (`.githooks/pre-push`, `scripts/pc-verrou.mjs`) refuse l'envoi parti au mauvais endroit : ne jamais le contourner. Runner commun, mode d'emploi et ajout d'un projet : `runner-pc/` du repo privé `agents-claude`.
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

Ce qui a fait gagner du temps : e2e en parallèle (4 min 30 → 1 min 30), build en parallèle des tests, pas d'attente sur les pull requests, pas de Release inutile, tests rapides seulement en local, une seule doc, demandes regroupées.
