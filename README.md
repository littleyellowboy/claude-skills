# Pratiques de développement avec Claude

Règles et workflow mis au point sur le projet Quests (appli Android perso, novembre–décembre 2026), à réutiliser sur les autres projets. Pour démarrer un projet :
1. copier le **modèle de `CLAUDE.md`** (en bas de ce fichier) à la racine du nouveau repo et l'adapter ;
2. donner à Claude le **prompt de démarrage** (juste en dessous).

Toutes les règles ci-dessous sont des choix validés à l'usage. Les adapter au projet, sans en enlever sans raison.

---

## 0. Prompt de démarrage d'un nouveau projet

> Nouveau projet : <description en une phrase>. Repo : <owner/repo> (privé). Lis CLAUDE.md et applique ses règles à chaque intervention. Commence par : la structure du repo, un README pour développeurs, docs/DOCUMENTATION.md, les tests (unitaires + parcours), la CI GitHub Actions, la revue de sécurité. Puis on avancera petit à petit, une issue par demande. Réponds-moi en français, court (je lis sur téléphone).

---

## 1. Principes

- **Un repo = la source de vérité.** Code, doc, règles de travail (`CLAUDE.md`), maquette de navigation, notes de version : tout est dans le repo. Aucune copie à tenir à jour ailleurs (une copie finit toujours périmée).
- **Réponses courtes, en français**, lisibles sur téléphone.
- **Partir de l'état réel** : `git pull` avant de commencer ; lire un fichier avant de le modifier, jamais le réécrire à partir d'un extrait ou de mémoire.
- **Proposer des améliorations** quand une demande peut être mieux faite, brièvement, sans les coder sans accord.
- **Bug signalé** : le reproduire d'abord avec les données réelles (captures, transcript), donner la cause en une phrase, corriger, ajouter le test qui l'aurait vu. Si ce n'est pas un bug, le dire.
- **Décisions de l'utilisateur** : une fois validées, elles sont notées (doc, « choix d'interface validés ») et ne sont pas défaites sans demander.
- **Aucune tâche planifiée** (notifications, mises à jour automatiques) sans accord explicite, accord noté dans `CLAUDE.md`.
- **Pas de nouveau produit en douce** : un seul produit par repo, pas de page ou d'artifact annexe non demandé.

---

## 2. Workflow d'une demande (de bout en bout)

1. **Début d'intervention**
   - Relire `CLAUDE.md`, `docs/DOCUMENTATION.md` (et la maquette de navigation s'il y en a une).
   - `git pull`.
   - Lire les commentaires récents des issues :
     `gh api "repos/<owner>/<repo>/issues/comments?since=<date ISO>"`
   - Si la livraison précédente n'a pas été vérifiée : vérifier la CI et la Release.
   - Démarrer le chrono : `date +%s > /tmp/t0`.
2. **Issue** : une issue GitHub par demande (voir § 3).
3. **Code** + **test** qui couvre le changement (voir § 5).
4. **Revue de sécurité** (voir § 4), notée dans le journal de la doc.
5. **Doc dans le même commit** (voir § 6).
6. **Tests rapides en local** (syntaxe + unitaires, ~20 s). Parcours dans le navigateur en local seulement pour un changement d'interface, une capture ou un échec à reproduire.
7. **Capture d'écran** (largeur téléphone, 400 px) pour tout changement d'interface ; avant / après côte à côte quand c'est une retouche visuelle. L'envoyer à l'utilisateur.
8. **Commit + push sur `main`** (une seule branche, voir § 7). Message en français, « Refs #N ».
9. **Attendre la CI jusqu'à la Release** (~2–3 min), puis répondre avec la version publiée et le bloc de durées (§ 8). Si un job échoue : lire le journal (branche `ci-log`), corriger, repousser dans la même intervention.
10. **Mettre à jour l'issue** : « Ce que j'ai fait », « Version ».

**Regrouper** plusieurs demandes dans un même push quand c'est possible : une seule attente de CI.

---

## 3. Suivi par issues GitHub

- **Une issue par demande.** Étiquettes : `nouveau`, `changement`, `bug`, `dev`, `action requise` (rouge).
- **Corps de l'issue** :
  ```
  ## Prompt
  <les mots exacts de l'utilisateur>

  ## Ce que j'ai fait
  <ce qui a changé, pour l'utilisateur ; cause en une phrase si c'est un bug>

  ## Version
  v1.0.N
  ```
- Les commits citent l'issue (`Refs #N`) mais **ne la ferment jamais** : c'est l'utilisateur qui clôture. **Issue clôturée = validée.**
- Si l'utilisateur **commente** une issue (ça ne correspond pas) : corriger, puis mettre l'issue à jour (commentaire + version).
- **Action requise** : quand l'utilisateur doit répondre, décider ou tester quelque chose de précis, poser l'étiquette `action requise` avec un commentaire qui dit exactement quoi faire ; la retirer dès qu'il a répondu.
- Pas de tableau « à valider » en fin de réponse : les issues ouvertes suffisent. L'utilisateur peut les suivre dans un tableau GitHub Project (ajout automatique des issues du repo).

---

## 4. Revue de sécurité (obligatoire pour tout nouveau code)

Faite **avant le push**, notée dans le journal de `docs/DOCUMENTATION.md` par une ligne « Revue de sécurité : … » (ce qui a été vérifié, trouvé, corrigé, risques restants). Le build échoue si la ligne manque.

1. **Entrées** : tout texte venant de l'utilisateur, d'un import, d'une base téléchargée ou du réseau est échappé avant d'entrer dans du HTML (attributs compris). Jamais d'`innerHTML` avec une donnée brute, jamais d'`eval` / `new Function` / gestionnaire inline construit à partir de données. Préférer `textContent`.
2. **Validation** : toute donnée externe (import, stockage, base téléchargée, champ de formulaire, données venues du natif) est validée strictement : types, bornes, longueurs, listes autorisées, motifs (`^…$`), dates réelles, pas de clé `__proto__` / `constructor` / `prototype`. Objets reconstruits champ par champ. Une donnée invalide ne remplace jamais une donnée valide.
3. **Réseau** : seulement les domaines nécessaires, en HTTPS, sans identifiants (`credentials: 'omit'`), taille maximale, empreinte (SHA-256) vérifiée. CSP stricte dans la page, élargie au strict minimum (jamais `*`, jamais `unsafe-eval`).
4. **Secrets** : aucun jeton, mot de passe, clé ni donnée personnelle dans le code, les journaux, les notifications ou un repo public. Clés de signature et mots de passe uniquement dans les **secrets GitHub** (+ une copie de secours chez l'utilisateur). Si un secret a été commité un jour : le retirer de tout l'historique, supprimer les anciennes Releases qui le contiennent, changer ce qui peut l'être.
5. **Mobile / build** : pas de nouvelle permission, activité ou fournisseur exporté sans nécessité ; intents explicites, `PendingIntent` immuables ; validation refaite côté natif.
6. **CI** : actions épinglées par **SHA** (avec la version en commentaire), `permissions: {}` au niveau du workflow puis le minimum par job, `persist-credentials: false` sur chaque checkout, jeton donné seulement aux étapes qui en ont besoin, pas de `pull_request_target`, aucun code tiers exécuté (les sources externes sont lues comme du texte, jamais `npm install` / `eval` / `require` dessus).
7. **Dépendances** : `npm audit` à 0 (vérifié par la CI) ; pas de nouvelle dépendance sans raison.
8. **Tests de sécurité** : chaque protection a un test qui prouverait la faille (injection avec des noms piégés du type `"><img src=x onerror=…>`, données piégées dans le stockage, bases piégées), et on vérifie qu'il **échoue si la protection est retirée** (test de mutation).

---

## 5. Tests

- **Unitaires** (`tests/unit/`, `node:test`) : moteurs, validation, modèle de données, migrations, scripts, et la structure même du projet (CI, manifeste, page).
- **Parcours dans un vrai navigateur** (`tests/e2e/`, Chrome sans interface via `playwright-core`, largeur 400 px) : **un fichier par fonctionnalité**, outils communs dans `tests/e2e/outils.js` (serveur local sur 127.0.0.1, ouverture de la page, données de test, faux module natif). Lancés **en parallèle** (`--test-concurrency=4`) : chaque fichier a son serveur et son navigateur.
- **Horloge et fuseau imposés** dans les parcours (`page.clock`, `timezoneId`) : la CI tourne en UTC. Pour vérifier comme la CI : `TZ=UTC npm test`.
- **Fixtures** (`tests/fixtures/`) : copie figée des données externes, pour les tests seulement, jamais embarquée dans l'appli.
- **Toute évolution ou correction ajoute ou adapte un test** ; un bug corrigé = le test qui l'aurait vu.
- **Mutation** : pour les protections et les corrections importantes, casser volontairement le code et vérifier que le test échoue, puis remettre.
- **Captures** pour l'interface : Playwright à 400 × 860, avant / après.
- Commandes types : `npm run check` (syntaxe), `npm run test:unit`, `npm run test:e2e`, `npm test` (tout).

---

## 6. Documentation (dans le même commit que le code)

- **`CLAUDE.md`** (racine) : les règles de travail, lues automatiquement par Claude. Toute nouvelle règle validée par l'utilisateur y est ajoutée avec sa date.
- **`docs/DOCUMENTATION.md`** : la doc complète et à jour (état, fonctionnement, données, choix validés, sécurité, tests, **journal daté** avec la ligne « Revue de sécurité »). Réécrite pour rester juste, pas seulement complétée.
- **`docs/NOUVEAUTES.md`** : une section `## Titre` en haut par version, ce qui change **pour l'utilisateur**. La CI la copie dans la Release.
- **`docs/NAVIGATION.md`** (si interface) : maquette de navigation qui **fait foi** (schéma Mermaid + tableaux écran → bouton → destination + règles du bouton retour), modifiable par l'utilisateur depuis son téléphone (GitHub > crayon). Si elle diffère de l'appli, aligner l'appli dessus après avoir résumé les différences.
- **`README.md`** pour développeurs : structure, commandes, CI.
- **Contrôle automatique** (`scripts/doc-check.js`, job « doc » de la CI) : du code change sans `DOCUMENTATION.md`, sans `NOUVEAUTES.md` ou sans nouvelle ligne « Revue de sécurité » → build en échec. Exception rare : `[sans-doc]` dans le message de commit (changement sans effet visible ni nouveau code), justifié.
- Doc seule : commit avec `[skip ci]`.

---

## 7. Git, CI et publication

- **Une seule branche : `main`** (projet solo). Pas de pull request : elles doublaient l'attente (tests sur la PR puis sur main) sans apporter de sécurité, puisque main ne publie que si tous les tests passent.
- **CI GitHub Actions** (`.github/workflows/…`), à chaque push sur `main` :
  - en parallèle : **doc** (contrôle de la doc), **unit** (syntaxe, unitaires, `npm audit`), **e2e** (parcours), **build** (ex. APK signé + vérification du certificat de signature contre l'empreinte attendue) ;
  - **release** : attend tous les jobs, puis publie la Release `v1.0.<n° de run>` avec ses notes (le build a déposé l'artefact, gardé 1 jour) ;
  - **pas de Release** quand seuls les tests ou la doc changent (script qui compare au dernier tag les fichiers qui changent vraiment l'appli) ; un lancement à la main publie toujours ;
  - **journal d'échec** : chaque job en échec pousse son journal sur une branche `ci-log` (`info.txt` dit quel job), car Claude n'a pas accès aux journaux Actions ;
  - propriétés de sécurité de la CI vérifiées par un test unitaire (`tests/unit/ci.test.js`) avec mutations.
- **Vérifier** : `gh api repos/<owner>/<repo>/commits/<sha>/check-runs` puis `gh api repos/<owner>/<repo>/releases/latest`. La Release prouve que tout a réussi.
- **Commits** en français, message clair sur ce qui change pour l'utilisateur, `Refs #N`.
- **Données de référence** (si besoin) : dans un **repo public séparé**, construit par ses propres scripts et sa CI (sources lues comme du texte, validation stricte, manifeste avec empreintes), téléchargées et vérifiées par l'appli. Jamais de données de référence en dur dans le code, jamais de fichier de données modifié à la main. Notification (issue qui mentionne le propriétaire) à chaque nouvelle publication ou échec.

---

## 8. Durées de chaque livraison

À la fin de chaque réponse qui livre quelque chose, ce bloc, avec des temps **mesurés** (`date +%s` au début et au push ; `started_at` / `completed_at` des check-runs ; `published_at` de la Release), jamais estimés :

```
Prompt à 15h27 :
3 nouveautés, 2 corrections … 3 min
Tests, déploiement … 2 min
Total : 5 min (à 15h32)
```

La réponse part **après** la publication : version et total sont toujours dans la même réponse.

Ce qui a fait gagner du temps : tests e2e en parallèle (4 min 30 → 1 min 30), build en parallèle des tests, pas de pull request, pas de Release inutile, tests rapides seulement en local, une seule doc (pas de copies), demandes regroupées.

---

## 9. Données de l'utilisateur et évolutions

- **Ne jamais perdre de données** : clés de stockage existantes gardées ; toute nouvelle structure passe par une **migration faite une seule fois** (drapeau dans la config), avec une **copie intacte** des données d'avant gardée à côté.
- **Modèle de données unique** quand c'est possible (ex. un objectif = libellé + mesure + répétition + alerte + sous-objectifs + état) : un nouveau besoin entre d'abord dans le modèle ; si ça ne rentre pas, on en discute avant de coder.
- **Hors ligne d'abord** (si appli mobile) : tout marche sans réseau ; seule la mise à jour des données externes l'utilise, avec un message clair en cas d'échec, sans rien casser.
- **Identifiant d'appli et clé de signature** : ne jamais les changer (la mise à jour serait refusée, données perdues).
- **Export / import** de sauvegarde validé strictement, avec confirmation.

---

## 10. Modèle de `CLAUDE.md` à copier dans un nouveau repo

```markdown
# Règles de travail — <Nom du projet>

<Description en deux lignes : ce que c'est, pour qui, plateforme.>

Ces règles s'appliquent à **chaque** intervention sur ce repo, sans exception. Les relire en entier avant de commencer.

## Avant de toucher au code
1. Lire `docs/DOCUMENTATION.md` (seule doc de référence) et, s'il y en a une, `docs/NAVIGATION.md` (maquette qui fait foi).
2. `git pull`. Ne jamais réécrire un fichier à partir d'un extrait : le lire, puis le modifier.
3. Lire les commentaires récents des issues (`gh api "repos/<owner>/<repo>/issues/comments?since=…"`) et vérifier la livraison précédente (CI, Release).

## Pendant
- Répondre en **français, court** (lecture sur téléphone).
- **Proposer des améliorations** brièvement, sans les coder sans accord.
- Bug : le reproduire, donner la cause en une phrase, corriger, ajouter le test qui l'aurait vu.
- Respecter les choix validés (doc) ; ne pas les défaire sans demander.
- Aucune tâche planifiée sans accord explicite.
- **Issues** : une par demande (étiquettes nouveau / changement / bug / dev / action requise), corps Prompt / Ce que j'ai fait / Version ; commits « Refs #N » sans jamais fermer ; l'utilisateur clôture (= validé) ou commente (= à corriger) ; « action requise » + commentaire quand il doit faire quelque chose.
- Données : clés de stockage gardées, migration une seule fois avec copie des données d'avant.

## Revue de sécurité (obligatoire pour tout nouveau code, avant le push)
Entrées échappées ; données externes validées strictement ; réseau minimal (HTTPS, sans identifiants, taille et empreinte) ; aucun secret dans le repo (secrets GitHub seulement) ; permissions minimales (mobile et CI) ; actions épinglées par SHA ; `npm audit` à 0 ; test de sécurité vérifié par mutation. Résultat noté dans le journal de `docs/DOCUMENTATION.md` : ligne « Revue de sécurité : … ».

## Tests
- En local avant le push : `npm run check && npm run test:unit`. Parcours e2e (un fichier par fonctionnalité, en parallèle) dans la CI ; en local seulement pour l'interface, une capture ou un échec.
- Toute évolution ou correction ajoute ou adapte un test.
- Interface : capture à 400 px (avant / après).

## Documentation (dans le même commit)
`docs/DOCUMENTATION.md` à jour (journal daté + revue de sécurité), `docs/NOUVEAUTES.md` (section en haut), `docs/NAVIGATION.md` si la navigation change, `CLAUDE.md` si une règle change. Contrôlé par `scripts/doc-check.js`.

## Publier
- Une seule branche, `main` ; regrouper les demandes dans un même push.
- La CI (doc, unit, e2e, build en parallèle, puis release) publie `v1.0.N` seulement si tout passe, et seulement si l'appli a changé.
- Attendre la Release avant de répondre ; si un job échoue : branche `ci-log`, corriger, repousser.
- Commits en français, « Refs #N ».
- Fin de réponse : bloc de durées mesurées (Prompt à HHhMM / travail … / tests, déploiement … / Total … (à HHhMM)).
```
