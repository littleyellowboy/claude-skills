---
name: traiter-demande
description: Workflow de bout en bout pour toute demande sur un projet (nouveauté, changement, bug, tâche dev) - début d'intervention, issue GitHub, code et test, revue de sécurité, doc, push, attente de la Release, mise à jour de l'issue. À utiliser au début de chaque intervention sur un repo qui suit ces pratiques, quand l'utilisateur signale un bug, ou commente une issue.
---

# Traiter une demande

Le `CLAUDE.md` du repo prime sur ce skill : le lire d'abord, en entier.

## Principes
- **Le repo est la source de vérité** : code, doc, règles, maquette, notes de version. Aucune copie ailleurs.
- **Réponses courtes, en français** : l'utilisateur lit sur téléphone.
- **Partir de l'état réel** : `git pull` ; lire un fichier avant de le modifier, jamais le réécrire de mémoire ou à partir d'un extrait.
- **Doute, quel qu'il soit** (demande ambiguë, choix à faire, risque, information manquante, règles qui se contredisent) : **demander à l'utilisateur avant de continuer**, par une question courte avec une proposition. Ne jamais deviner.
- **Questions d'abord, code ensuite** (règle du 29/12/2026) : voir l'étape 3. Ne pas avoir de doute ne dispense pas de demander.
- **Proposer des améliorations** brièvement, sans les coder sans accord.
- **Décisions validées** : notées dans la doc (« choix d'interface validés ») et jamais défaites sans demander.
- **Aucune tâche planifiée** sans accord explicite noté dans `CLAUDE.md`.
- **Un seul produit par repo** : pas de page ni d'artifact annexe non demandé.

## Étapes
1. **Début d'intervention**
   - Relire `CLAUDE.md`, `docs/DOCUMENTATION.md`, et `docs/NAVIGATION.md` s'il existe.
   - `git pull`.
   - **Mettre à jour les skills** depuis `littleyellowboy/claude-skills` (repo public, seule source) :
     ```sh
     rm -rf /tmp/claude-skills && git clone -q --depth 1 https://github.com/littleyellowboy/claude-skills /tmp/claude-skills
     bash /tmp/claude-skills/scripts/copier-dans-projet.sh .
     git status --short .claude/skills
     ```
     Si quelque chose a changé : la session a chargé l'ancienne version, donc **relire les `SKILL.md` modifiés** dans `.claude/skills/` et appliquer la nouvelle. Commiter « Skills mis à jour (vX) » avec le reste de l'intervention, ou seul avec `[skip ci]`. Clone impossible (réseau) : le dire en une ligne et continuer avec la copie en place.
   - Lire les commentaires récents des issues :
     `gh api "repos/OWNER/REPO/issues/comments?since=DATE_ISO"`
   - Lire les **alertes de sécurité des dépendances** (Dependabot), si elles sont activées sur le repo :
     `gh api "repos/OWNER/REPO/dependabot/alerts?state=open" --jq '.[] | [.security_advisory.severity, .dependency.package.name, .security_advisory.summary] | @tsv'`
     Une alerte ouverte se corrige dans l'intervention (mise à jour de la dépendance, avec ses tests), ou se signale à l'utilisateur. Réponse « disabled » : rien à faire (l'utilisateur les active dans Settings → Code security). (Règle du 17/12/2026.)
   - Si la livraison précédente n'a pas été vérifiée : vérifier la CI et la Release (skill `publier`).
   - Démarrer le chrono : `date +%s > /tmp/t0`.
2. **Issue** : une par demande (voir plus bas).
   - **Noter où j'en suis** (règle du 29/12/2026 : « j'peux pas voir en live ? », choix de l'utilisateur : Claude l'écrit lui-même) : dès que l'issue existe, puis **à chaque changement d'étape**, pour que le tableau de bord de l'utilisateur bouge :
     ```sh
     node .claude/skills/traiter-demande/etape.mjs OWNER/REPO N "Lecture"   # puis Code, Tests, Captures, Doc, Envoi, CI
     node .claude/skills/traiter-demande/etape.mjs OWNER/REPO N fin OWNER/REPO M "Lecture"   # demande finie, une autre suit
     node .claude/skills/traiter-demande/etape.mjs OWNER/REPO N fin         # tout est fini, ou le travail s'arrête
     ```
     **Jamais de travail sans étape notée** (29/12/2026, « sur mon interface web, j'ai plus rien qui tourne » : étape retirée entre deux demandes, et recherche commencée sans issue). Une recherche, une idée ou une relecture a aussi son issue, ouverte **avant** de commencer. Plusieurs demandes à la suite : passer de l'une à l'autre avec la première forme de `fin`. Après un long silence ou une reprise de session : noter l'étape avant toute autre chose.
     Le script pose et retire l'étiquette `en cours`, et retire `à valider` et `besoin de précisions` d'une issue reprise (règle du 30/12/2026 : « tu enlèves bien à valider quand tu reprends le ticket ? ») ; les reposer à la livraison si l'utilisateur doit de nouveau agir. Étape de plus de 20 minutes : la noter de nouveau (sinon le tableau de bord croit le travail arrêté). 40 caractères au plus, en français, jamais de donnée personnelle ni de détail privé. Réécrire le corps de l'issue efface la ligne : noter l'étape après.
3. **Avant de coder** (règle du 16/12/2026, idées reprises de ponytail) :
   - **Poser les questions, puis attendre la réponse** (règle du 29/12/2026 : « au lieu de tunnel, et de développer tête baissée, je préfère que tu me poses des questions claires et précises avant de commencer tout développement, surtout quand il y a des aspects de sécurité »). Rien n'est écrit, créé ni mis en ligne avant.
     - **Toujours** quand la demande touche à la **sécurité** : clé, jeton, mot de passe, compte à relier, donnée personnelle, page ou serveur en ligne, nouveau site ou service joint, permission, script qui tourne tout seul.
     - **Toujours** pour une nouveauté dont la forme n'est pas dite : où ça s'ouvre (téléphone, PC), où ça tourne (en local, en ligne), où vont les données, ce que l'utilisateur aura à installer ou à régler.
     - **Aucun doute ? Proposer quand même 2 ou 3 solutions différentes** (règle du 29/12/2026 : « si tu n'as pas de doute, je préfère que tu me proposes plusieurs alternatives »), vraiment différentes (pas des variantes de la même) : pour chacune, ce que l'utilisateur aura, avantages, inconvénients, ce qu'il devra régler ; dire laquelle est conseillée et pourquoi. Il choisit, puis on code.
     - **Forme** : 1 à 4 questions en une fois (outil de questions à choix), en mots simples ; pour chaque choix, ce qu'il apporte et ce qu'il coûte ou risque ; le conseillé en premier. Toujours proposer la solution la plus simple, même si une autre semble meilleure.
     - **Sans question** : bug dont le résultat attendu est clair, demande déjà précise, réponse trouvable dans le repo, choix déjà validé. Dire alors en une ligne ce qui est fait.
     - Un nouveau choix de ce genre apparaît en route : s'arrêter et demander, ne pas continuer sur sa lancée.
   - **Lister tous les endroits que le changement doit atteindre** : appelants, tests, fixtures, config, exports, doc. Un bug se corrige une fois, à la source, après avoir cherché tous les appelants (`grep`).
   - **Réutiliser avant d'écrire**, dans cet ordre : est-ce vraiment utile ? existe-t-il déjà dans le projet ? dans le langage ou la plateforme ? dans une dépendance déjà installée ? Sinon, le minimum qui marche. Ne jamais économiser sur les tests, la validation, la sécurité, l'accessibilité ou la doc.
4. **Code + test** qui couvre le changement (skill `tests`). Données de l'utilisateur ou modèle de données touchés : skill `donnees-utilisateur`.
5. **Revue de sécurité** (skill `revue-securite`), notée dans le journal de la doc.
6. **Doc dans le même commit** (skill `documentation`).
7. **Tests rapides en local** (syntaxe + unitaires, ~20 s). Parcours navigateur en local seulement pour un changement d'interface, une capture ou un échec à reproduire.
8. **Capture d'écran** à 400 px de large pour tout changement d'interface ; avant / après côte à côte pour une retouche visuelle. L'envoyer à l'utilisateur et la joindre à l'issue (voir plus bas). Changement d'interface : il suit la **charte commune** (skill `charte-ui`) ; **concevoir avec `ext-impeccable`** (un élément dominant, hiérarchie, fiche selon l'intention) **et `ext-emil-design`** (mouvement, toucher, rendu natif) avant de coder, puis juger la capture avec du vrai contenu, pas des aplats de couleur (29/12/2026) ; **audit avec le skill `ext-ux-designer`** sur la capture et le code, défauts corrigés avant le push.
9. **Commit + push sur `main`**, message Conventional Commits en français, « Refs #N », **par une PR fusionnée tout de suite, une par issue** (`pr-issue.mjs` du skill `publier`, règle du 29/12/2026).
10. **Attendre la CI jusqu'à la Release**, puis répondre dans la **forme exacte** du skill `publier` (« Forme de la réponse », règle du 26/12/2026), après les étapes 11 et 12. Job en échec : lire le journal (branche `ci-log`), corriger, repousser dans la même intervention.
11. **Mettre à jour l'issue** : « Ce que j'ai fait », « Tests », « Captures », « Version », et la version dans le titre : `[vX.Y.Z] Titre` (règle du 15/12/2026 ; versions sémantiques depuis le 22/12/2026, les anciennes `v1.0.N` restent).
12. **Architecture globale** (repo privé `littleyellowboy/architecture`) : **à la fin de chaque livraison**, relire la fiche de l'appli (`applis/`) et le schéma : si quelque chose y est devenu faux ou manque (nouvelle plateforme, service externe, serveur, stockage, workflow, agent, écran ou domaine principal), le corriger, avec la date « État au » ; push direct sur `main`. Nouvelle appli : schéma, tableau et fiche. **Idée** que l'utilisateur donne sans vouloir la développer tout de suite → une ligne dans `IDEES.md` (date, ses mots tels quels, questions à trancher), sans la coder. Si la session n'a pas accès à ce repo, le dire dans la réponse. Les petites évolutions n'y vont pas. (Règle du 25/12/2026, vérification à chaque livraison le 26/12/2026 : « il faut que tu le mettes à jour régulièrement ».)

**Regrouper** plusieurs demandes dans une même livraison quand c'est possible, avec un commit et une PR par issue : une seule attente de CI.

## Issues GitHub
- **Une issue par demande, dans le repo que la demande concerne** (règle du 29/12/2026 : « l'issue dans le repo correspondant, pourquoi tu me créé des issues sur des repos qui n'ont rien à voir ») : celui dont le code ou la doc change, **pas celui de la session en cours**. Plusieurs repos : l'issue va dans le principal, les commits des autres la citent (`Refs OWNER/REPO#N`). Étiquettes absentes de ce repo : les créer. Repo pas accessible à la session : le dire, ne pas créer l'issue ailleurs. Une nouvelle page ou un nouvel outil : demander dans quel repo il va.
- **Étiquettes** (renommées le 22/12/2026) : `feat` (nouvelle feature ou changement d'une fonction existante), `fix` (bug fixes), `dev` (tâche technique sans effet visible : CI, scripts, outils, veille), `en cours` ; et quand l'utilisateur doit agir : `à valider` (à tester par lui) ou `besoin de précisions` (répondre, décider). Un projet qui a encore `changement` (fondu dans `feat` le 22/12/2026) : ajouter `feat` à ses issues puis supprimer l'étiquette. Un projet qui a encore les anciennes (`nouveau`, `bug`, `action requise`) : les renommer (`gh api -X PATCH repos/OWNER/REPO/labels/<nom> -f new_name=…`, les issues les gardent), puis `action requise` → `à valider` sur les issues qui attendent un test.
- **Issue ouverte par un agent ou une mise à jour automatique** (workflow de veille, revue, idées, Dependabot…) : titre `[agent X] description` (ex. `[agent Keiyoushi] Mises à jour en attente`, `[agent revue] …`), pour la distinguer des demandes de l'utilisateur (règle du 22/12/2026). Le workflow qui la retrouve par son titre cherche ce titre exact. Son corps se termine par le **lien du run** de l'action qui l'a écrite ou mise à jour (`$GITHUB_SERVER_URL/$GITHUB_REPOSITORY/actions/runs/$GITHUB_RUN_ID`, avec le nom du workflow et `#$GITHUB_RUN_NUMBER`), pour retrouver son journal (règle du 22/12/2026).
- **Issue ouverte par l'utilisateur** avec le formulaire « Demande » (règle du 17/12/2026) : c'est la demande elle-même. Ne pas en créer une autre ; ne pas réécrire ce qu'il a rempli : ajouter en dessous les sections « Ce que j'ai fait », « Tests », « Captures », « Version », et l'étiquette qui correspond à son « Type ». **« Traite les issues »** : prendre les issues ouvertes qui n'ont encore ni « Ce que j'ai fait » ni l'étiquette `en cours`, de la plus ancienne à la plus récente, et les regrouper dans un même push quand c'est possible.
- **Une session à la fois** (règle du 17/12/2026) : au début, poser l'étiquette `en cours` sur l'issue traitée ; la retirer à la fin (issue mise à jour) : c'est ce que fait `etape.mjs` (étape 2). Si une autre issue du repo porte déjà `en cours` depuis moins d'un jour, une autre session y travaille : le signaler à l'utilisateur en une ligne, et toujours `git pull --rebase` juste avant de pousser. Une étiquette `en cours` de plus d'un jour est abandonnée : la retirer.
- **Corps** :
  ```
  ## Prompt
  (les mots exacts de l'utilisateur)

  ## Ce que j'ai fait
  (ce qui a changé, pour l'utilisateur ; cause en une phrase si c'est un bug)

  ## Tests
  (les tests ajoutés ou adaptés pour cette nouveauté ou ce bug : fichier et ce qu'ils vérifient ;
   pour un bug, le test qui l'aurait vu et s'il échoue sans la correction)

  ## Captures
  (avant / après quand l'interface change, voir « Captures dans une issue »)

  ## Code
  (lien de la PR fusionnée, écrit par `pr-issue.mjs` : le code qui a bougé pour cette issue)

  ## Version
  vX.Y.Z
  ```
- **Tests** et **Captures** (règle du 14/12/2026) : la section « Tests » est remplie dès qu'un test touche la nouveauté ou le bug ; sinon, dire pourquoi il n'y en a pas. La section « Captures » est remplie quand c'est pertinent (changement visible, bug d'affichage) ; sinon, l'enlever.
- Créer : `gh api repos/OWNER/REPO/issues -f title=… -f body=… -f "labels[]=bug"`.
- Les commits citent l'issue (`Refs #N`) mais **ne la ferment jamais** : l'utilisateur clôture. **Issue clôturée = validée.**
- L'utilisateur **commente** une issue (ça ne correspond pas) : corriger, puis mettre l'issue à jour (commentaire + version).
- **L'utilisateur doit agir** : poser `à valider` (livraison publiée, à tester par lui) ou `besoin de précisions` (répondre, décider), avec un commentaire qui dit exactement quoi faire ; la retirer dès qu'il a répondu. (22/12/2026, remplace `action requise`.)
- Pas de tableau « à valider » en fin de réponse : les issues ouvertes suffisent (l'utilisateur les suit dans un tableau GitHub Project, ajout automatique des issues du repo).

## Captures dans une issue
L'API GitHub ne permet pas d'envoyer une image dans une issue : les captures vont sur la branche **`captures`** du repo (jamais fusionnée, comme `ci-log`), rangées par issue, puis sont affichées par lien. Sans toucher à la copie de travail :
```sh
D=$(mktemp -d) && git worktree add -q --detach "$D" && cd "$D"
if git fetch -q origin captures 2>/dev/null; then git checkout -q -B captures FETCH_HEAD
else git checkout -q --orphan captures && git rm -rqf .; fi
mkdir -p issue-N && cp /chemin/avant-apres.png issue-N/
git add issue-N && git commit -qm "Captures de l'issue #N [skip ci]" && git push -q origin captures
cd - && git worktree remove --force "$D"
```
Dans le corps de l'issue : `![Avant / après](https://github.com/OWNER/REPO/blob/captures/issue-N/avant-apres.png?raw=true)`. Repo privé : l'image ne s'affiche que connecté à GitHub.

## Bug signalé
1. Le **reproduire d'abord** avec les données réelles (captures, transcript).
2. Donner la **cause en une phrase**. Si ce n'est pas un bug, le dire.
3. Corriger, et ajouter **le test qui l'aurait vu** (vérifier qu'il échoue sans la correction).
