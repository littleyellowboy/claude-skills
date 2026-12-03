# Pratiques de développement avec Claude

Règles et workflow mis au point sur le projet Quests (appli Android perso, novembre–décembre 2026 ; mis à jour le 03/12/2026), à réutiliser sur les autres projets. Pour démarrer un projet :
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

Version **complète** (alignée sur le `CLAUDE.md` de Quests au 03/12/2026) : Claude ne lit que le `CLAUDE.md` du repo sur lequel il travaille, jamais ce README. Copier tout le bloc, remplacer les `<…>`, supprimer seulement ce qui ne s'applique pas (ex. « Hors ligne d'abord » pour un site, « Mobile » sans appli Android).

````markdown
# Règles de travail — <Nom du projet> (repo <owner>/<repo>)

<Ce que c'est, pour qui, plateforme, en deux lignes.> <Identifiant d'appli s'il y en a un, à ne jamais changer.>

**Hors ligne d'abord** (appli mobile) : tout doit marcher sans réseau. Seule la mise à jour des données externes utilise internet ; sans connexion, elle échoue avec un message clair (« pas de connexion internet ») et ne touche à rien.

Ces règles s'appliquent à **chaque** intervention sur ce repo, sans exception. Les relire en entier avant de commencer.

## Avant de toucher au code
1. Lire `docs/DOCUMENTATION.md` (doc complète : fonctionnement, données, choix validés, journal). C'est la seule doc de référence.
   Lire aussi `docs/NAVIGATION.md` (s'il existe) : **maquette de navigation qui fait foi** (écrans, boutons, liens, bouton retour). L'utilisateur peut la modifier depuis son téléphone : si elle diffère de l'appli, aligner l'appli dessus (après lui avoir résumé les différences). Toute évolution qui touche la navigation met ce fichier à jour dans le même commit.
2. Partir de l'état réel du repo (`git pull`). Ne jamais réécrire un fichier de mémoire ni à partir d'un extrait : lire le fichier, puis le modifier.
3. **Lire les commentaires récents des issues** (`gh api "repos/<owner>/<repo>/issues/comments?since=…"`) et vérifier que la livraison précédente est bien publiée (CI, Release).

## Pendant
- Répondre en **français, court** : l'utilisateur lit sur téléphone.
- Un seul produit : ce repo. Ne jamais créer de nouvelle page ou de nouvel artifact non demandé.
- **Aucune donnée de référence en dur dans le code** (listes, catalogues, libellés externes…) : elles vivent dans un repo de données séparé, construit par ses scripts ; ne jamais modifier un fichier de données à la main. <À supprimer si le projet n'a pas de données externes.>
- **Modèle de données unique** (`<fichier du modèle>`, doc § <n>) : quand l'utilisateur demande un nouveau type d'élément, **d'abord essayer de le faire entrer dans ce modèle** (combinaison existante, ou nouvelle valeur facultative) ; si ça ne rentre pas, **en discuter avec lui (évolutivité) avant de coder**.
- **Ne jamais perdre de données** : garder les clés de stockage (`<liste des clés>`). Toute nouvelle structure passe par une migration faite une seule fois (drapeau dans la config), avec une copie intacte des données d'avant.
- Ne jamais changer l'identifiant d'appli ni la clé de signature (secrets GitHub du repo, jamais dans le code) : la mise à jour serait refusée.
- Respecter les « choix d'interface validés » (doc) : ne pas les défaire sans demander.
- **Proposer des améliorations** : si un choix ou une demande peut être mieux fait, ou si une idée utile se présente, le proposer brièvement (sans le coder sans accord).
- Aucune tâche planifiée Claude (notifications, mises à jour automatiques) sans accord explicite. Accords déjà donnés : <aucun>.
- **Suivi par issues GitHub** : une issue par demande dans `<owner>/<repo>` (étiquettes nouveau / changement / bug / dev / action requise), avec dans le corps : **Prompt** (les mots exacts de l'utilisateur), **Ce que j'ai fait**, **Version** (Release `v1.0.N` impactée). Les commits citent l'issue (« Refs #N ») mais **ne la ferment jamais** : c'est l'utilisateur qui clôture ; une issue clôturée = OK. S'il commente une issue (ça ne correspond pas), corriger puis mettre l'issue à jour. Pas de tableau « À valider » en fin de réponse. **Quand une action de l'utilisateur est nécessaire** (répondre, décider, tester quelque chose de précis), mettre l'étiquette « action requise » avec un commentaire qui dit quoi faire ; la retirer quand il a répondu.
- Bug signalé : le reproduire d'abord avec les données de l'utilisateur (captures, transcript), donner la cause en une phrase, puis corriger. Si ce n'est pas un bug, le dire.

## Revue de sécurité (obligatoire pour tout nouveau code)
La sécurité est prioritaire. Chaque modification de code (appli, scripts, workflows) passe par cette revue **avant le push**, et son résultat est noté dans le journal de `docs/DOCUMENTATION.md` par une ligne « Revue de sécurité : … » (ce qui a été vérifié, ce qui a été trouvé et corrigé, risques restants). Le build échoue si cette ligne manque.
1. **Entrées** : tout texte venant de l'utilisateur, d'un import, d'une donnée téléchargée ou du réseau est échappé avant d'entrer dans du HTML (y compris attributs, `class`, `title`). Jamais d'`innerHTML` avec une donnée non échappée, jamais d'`eval` / `new Function` / gestionnaire inline construit à partir de données.
2. **Validation** : toute donnée externe (import, stockage, donnée téléchargée, champ de formulaire) est validée strictement (types, bornes, longueurs, listes autorisées, dates réelles, pas de clé `__proto__` / `constructor` / `prototype`) avant d'être gardée ou utilisée ; une donnée invalide ne remplace jamais une donnée valide.
3. **Réseau** : seulement les domaines nécessaires, en HTTPS, sans identifiants (`credentials: 'omit'`), avec taille maximale et empreinte vérifiée. Toute nouvelle adresse passe par la CSP, élargie au strict minimum (jamais `*`, jamais `unsafe-eval`).
4. **Secrets** : aucun jeton, mot de passe ou donnée personnelle dans le code, les journaux, les notifications ou un repo public. Les clés vivent uniquement dans les secrets GitHub (et une copie de secours chez l'utilisateur).
5. **Mobile et build** : pas de nouvelle permission, activité ou fournisseur exporté sans nécessité ; actions GitHub épinglées par SHA ; permissions des workflows minimales ; aucun code tiers exécuté dans les workflows (sources externes lues comme du texte).
6. **Dépendances** : `npm audit` sans vulnérabilité ; pas de nouvelle dépendance sans raison.
7. **Tests de sécurité** : ajouter ou adapter un test qui prouverait la faille (injection, validation) et vérifier qu'il échoue si la protection est retirée (test de mutation).

## Tests (avant chaque push : rapides en local, tout dans la CI)
- En local avant le push : `npm run check && npm run test:unit` (~20 s). Les parcours dans le navigateur (`tests/e2e/`) tournent dans la CI à chaque push ; les lancer en local seulement pour un changement d'interface, une capture ou pour reproduire un échec. `npm test` lance tout.
- Toute évolution ou correction ajoute ou adapte un test qui la couvre (un bug corrigé = un test qui l'aurait vu).
- `tests/fixtures/` = copie figée des données externes, pour les tests seulement (jamais embarquée).
- Pour un changement d'interface : regarder une capture à 400 px de large (et l'envoyer à l'utilisateur quand c'est utile).

## Documentation (obligatoire à chaque changement, dans le même commit)
1. Réécrire `docs/DOCUMENTATION.md` pour qu'il soit à jour (état et version, fonctionnement, journal daté avec la ligne « Revue de sécurité : … », nombre de tests).
2. **Notes de version** : ajouter en haut de `docs/NOUVEAUTES.md` une section `## Titre` qui liste, pour l'utilisateur, les nouveautés visibles. La CI la copie dans la Release.
3. `docs/NAVIGATION.md` si la navigation change ; `CLAUDE.md` si une règle validée change (avec sa date).

Le build échoue si du code change sans `docs/DOCUMENTATION.md`, sans `docs/NOUVEAUTES.md` ou sans nouvelle ligne « Revue de sécurité » (`scripts/doc-check.js`). Exception rare : `[sans-doc]` dans le message de commit, seulement pour un changement sans effet visible ni nouveau code, justifié dans le message.

## Publier
- **Une seule branche : `main`** (projet solo) : tests rapides en local, puis commit et push directement sur `main`. Pas de branche ni de pull request. **Regrouper** plusieurs demandes dans un même push quand c'est possible. La doc seule peut partir avec `[skip ci]`.
- Sur `main`, la CI lance en parallèle le contrôle de doc, les tests unitaires, les parcours et la construction ; la Release `v1.0.N` (avec ses notes) n'est publiée que si tout a réussi, et seulement si l'appli a changé.
- **Attendre la publication avant de répondre** : après le push, suivre les check-runs de `main` jusqu'à la Release (`gh api repos/<owner>/<repo>/commits/<sha>/check-runs`, puis `releases/latest`), puis répondre avec la version publiée et le bloc de durées complet. Si un job échoue : lire le journal (branche `ci-log`, `info.txt`), corriger et repousser dans la même intervention.
- Commits en français, message clair sur ce qui change pour l'utilisateur, « Refs #N ».
- **Durées à chaque livraison** : en fin de réponse, ce bloc, avec des temps mesurés (`date +%s` au début et au push ; horodatages `started_at` / `completed_at` des check-runs et `published_at` de la Release), jamais estimés :
  ```
  Prompt à 15h27 :
  <ce qui a été fait, ex. 3 nouveautés, 2 corrections> … 3 min
  Tests, déploiement … 2 min
  Total : 5 min (à 15h32)
  ```
  Le bloc est complet dans la réponse (version publiée comprise). Sans Release (tests ou doc seuls), « Tests, déploiement » = jusqu'à la fin des jobs de `main`.
````

### Vérifier un projet existant
Si un autre projet ne répond pas comme Quests : comparer son `CLAUDE.md` à ce modèle (c'est le seul fichier de règles qu'il lit). Les écarts habituels : fichier absent, ancienne version condensée, bloc de durées sans format exact, revue de sécurité sans ses 7 points, pas de règle « attendre la Release ».
