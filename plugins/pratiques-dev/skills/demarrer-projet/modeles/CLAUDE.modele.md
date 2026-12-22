# Règles de travail — <Nom du projet> (repo <owner>/<repo>)

<Ce que c'est, pour qui, plateforme, en deux lignes.> <Identifiant d'appli s'il y en a un, à ne jamais changer.>

**Hors ligne d'abord** (appli mobile) : tout doit marcher sans réseau. Seule la mise à jour des données externes utilise internet ; sans connexion, elle échoue avec un message clair (« pas de connexion internet ») et ne touche à rien.

Ces règles s'appliquent à **chaque** intervention sur ce repo, sans exception. Les relire en entier avant de commencer.

## Avant de toucher au code
1. Lire `docs/DOCUMENTATION.md` (doc complète : fonctionnement, données, choix validés, journal). C'est la seule doc de référence.
   Lire aussi `docs/NAVIGATION.md` (s'il existe) : **maquette de navigation qui fait foi** (écrans, boutons, liens, bouton retour). L'utilisateur peut la modifier depuis son téléphone : si elle diffère de l'appli, aligner l'appli dessus (après lui avoir résumé les différences). Toute évolution qui touche la navigation met ce fichier à jour dans le même commit.
2. Partir de l'état réel du repo (`git pull`). Ne jamais réécrire un fichier de mémoire ni à partir d'un extrait : lire le fichier, puis le modifier.
   **Mettre à jour les skills** de `.claude/skills/` depuis `littleyellowboy/claude-skills` (commandes dans le skill `traiter-demande`) ; si un skill a changé, relire son `SKILL.md` avant de continuer.
3. **Lire les commentaires récents des issues** (`gh api "repos/<owner>/<repo>/issues/comments?since=…"`) et vérifier que la livraison précédente est bien publiée (CI, Release).

## Pendant
- Répondre en **français, court** : l'utilisateur lit sur téléphone.
- Un seul produit : ce repo. Ne jamais créer de nouvelle page ou de nouvel artifact non demandé.
- **Aucune donnée de référence en dur dans le code** (listes, catalogues, libellés externes…) : elles vivent dans un repo de données séparé, construit par ses scripts ; ne jamais modifier un fichier de données à la main. <À supprimer si le projet n'a pas de données externes.>
- **Modèle de données unique** (`<fichier du modèle>`, doc § <n>) : quand l'utilisateur demande un nouveau type d'élément, **d'abord essayer de le faire entrer dans ce modèle** (combinaison existante, ou nouvelle valeur facultative) ; si ça ne rentre pas, **en discuter avec lui (évolutivité) avant de coder**.
- **Ne jamais perdre de données** : garder les clés de stockage (`<liste des clés>`). Toute nouvelle structure passe par une migration faite une seule fois (drapeau dans la config), avec une copie intacte des données d'avant.
- Ne jamais changer l'identifiant d'appli ni la clé de signature (secrets GitHub du repo, jamais dans le code) : la mise à jour serait refusée.
- **Interface : charte commune « encre et papier »** (skill `charte-ui`) pour tout écran, accent de l'appli : <accent clair / sombre>. Ne pas s'en écarter sans accord ; une évolution se fait dans la charte, pour toutes les applis. (Règle du 11/12/2026.) Jamais de fenêtre native (`alert`, `confirm`, `prompt`) : fenêtre de la charte (`dialogue.js`). (Règle du 13/12/2026.) Icône d'appli selon la charte : fond encre, traits papier, un seul trait rouge corail #FF8A7A (le même pour toutes les applis). (Règle du 14/12/2026.)
- Respecter les « choix d'interface validés » (doc) : ne pas les défaire sans demander.
- **Doute, quel qu'il soit** (demande ambiguë, choix à faire, risque, information manquante, règles qui se contredisent) : **demander à l'utilisateur avant de continuer**, par une question courte avec une proposition. Ne jamais deviner. (Règle du 10/12/2026.)
- **Avant de coder** : lister tous les endroits que le changement doit atteindre (appelants, tests, fixtures, config, exports, doc) ; un bug se corrige une fois, à la source, après avoir cherché tous les appelants. **Réutiliser avant d'écrire**, dans cet ordre : est-ce vraiment utile ? existe-t-il déjà dans le projet ? dans le langage ou la plateforme ? dans une dépendance déjà installée ? sinon, le minimum qui marche. Ne jamais économiser sur les tests, la validation, la sécurité, l'accessibilité ou la doc. (Règle du 16/12/2026, idées reprises de ponytail.)
- **Proposer des améliorations** : si un choix ou une demande peut être mieux fait, ou si une idée utile se présente, le proposer brièvement (sans le coder sans accord).
- Aucune tâche planifiée Claude (notifications, mises à jour automatiques) sans accord explicite. Accords déjà donnés : <aucun>.
- **Suivi par issues GitHub** : une issue par demande dans `<owner>/<repo>` (étiquettes feat (nouvelle feature ou changement d'une fonction existante) / fix (bug fixes) / dev (tâche technique sans effet visible : CI, scripts, outils, veille ; type `chore` / `ci` des commits) / en cours ; renommées le 22/12/2026, « changement » fondu dans feat le 22/12/2026). L'utilisateur peut ouvrir l'issue lui-même avec le formulaire « Demande » (`.github/ISSUE_TEMPLATE/demande.yml`) : elle est la demande, son texte n'est pas réécrit, Claude ajoute ses sections en dessous ; « traite les issues » = les issues ouvertes pas encore traitées, de la plus ancienne à la plus récente. **Une session à la fois** : étiquette « en cours » sur l'issue pendant le travail, retirée à la fin ; si une autre issue porte « en cours » depuis moins d'un jour, le signaler. (Formulaire et « en cours » : règle du 17/12/2026.) Chaque issue créée par Claude a dans le corps : **Prompt** (les mots exacts de l'utilisateur), **Ce que j'ai fait**, **Tests** (les tests ajoutés ou adaptés pour cette nouveauté ou ce bug, et ce qu'ils vérifient), **Captures** (avant / après quand c'est pertinent, déposées sur la branche `captures` : skill `traiter-demande`) (Tests et Captures : règle du 14/12/2026), **Version** (Release `vX.Y.Z` impactée ; aussi au début du titre de l'issue : `[vX.Y.Z] Titre`, mise à jour à chaque nouvelle version qui la touche, règle du 15/12/2026). **Issue ouverte par un agent ou une mise à jour automatique** (workflow de veille, revue, idées, Dependabot…) : titre `[agent X] description` (ex. `[agent Keiyoushi] Mises à jour en attente`, `[agent revue] …`), pour la distinguer des demandes de l'utilisateur (règle du 22/12/2026). Le workflow qui la retrouve par son titre cherche ce titre exact. Son corps se termine par le **lien du run** de l'action qui l'a écrite ou mise à jour (`$GITHUB_SERVER_URL/$GITHUB_REPOSITORY/actions/runs/$GITHUB_RUN_ID`, avec le nom du workflow et `#$GITHUB_RUN_NUMBER`), pour retrouver son journal (règle du 22/12/2026). Les commits citent l'issue (« Refs #N ») mais **ne la ferment jamais** : c'est l'utilisateur qui clôture ; une issue clôturée = OK. S'il commente une issue (ça ne correspond pas), corriger puis mettre l'issue à jour. Pas de tableau « À valider » en fin de réponse. **Quand l'utilisateur doit agir**, avec un commentaire qui dit quoi faire : étiquette « à valider » (à tester par lui) ou « besoin de précisions » (répondre, décider) ; la retirer quand il a répondu (22/12/2026, remplace « action requise »).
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
- Appli Android : **parcours sur téléphone virtuel** dans la CI (job `e2e`, émulateur), seulement quand l'appli change ; ses captures (artefact `captures-e2e`) se joignent à l'issue. <À supprimer si le projet n'a pas d'appli Android.> (Règle du 17/12/2026.)
- **Scripts de CI communs** dans `scripts/commun/` (copie de `claude-skills/ci`, mise à jour avec les skills ; ne pas les modifier ici), réglés par `ci.config.json`. (Règle du 17/12/2026.)
- `tests/fixtures/` = copie figée des données externes, pour les tests seulement (jamais embarquée).
- Pour un changement d'interface : regarder une capture à 400 px de large (et l'envoyer à l'utilisateur quand c'est utile).

## Documentation (obligatoire à chaque changement, dans le même commit)
1. Réécrire `docs/DOCUMENTATION.md` pour qu'il soit à jour (état et version, fonctionnement, journal daté avec la ligne « Revue de sécurité : … », nombre de tests).
2. **Notes de version** : ajouter en haut de `docs/NOUVEAUTES.md` une section `## Titre` qui liste, pour l'utilisateur, les nouveautés visibles, chacune avec le lien de son issue `[#N](https://github.com/<owner>/<repo>/issues/N)` (15/12/2026). La CI la copie dans la Release.
3. `docs/NAVIGATION.md` si la navigation change ; `CLAUDE.md` si une règle validée change (avec sa date).

Le build échoue si du code change sans `docs/DOCUMENTATION.md`, sans `docs/NOUVEAUTES.md` ou sans nouvelle ligne « Revue de sécurité » (`scripts/commun/doc-check.mjs`). Exception rare : `[sans-doc]` dans le message de commit, seulement pour un changement sans effet visible ni nouveau code, justifié dans le message.

## Publier
- **Une seule branche : `main`** (projet solo ; seules exceptions, les branches techniques `ci-log` et `captures`, jamais fusionnées) : tests rapides en local, puis commit et push directement sur `main`. Pas de branche ni de pull request. **Regrouper** plusieurs demandes dans un même push quand c'est possible. La doc seule peut partir avec `[skip ci]`.
- Sur `main`, la CI lance en parallèle le contrôle de doc, les tests unitaires, les parcours et la construction ; la Release `vX.Y.Z` (avec ses notes) n'est publiée que si tout a réussi, et seulement si l'appli a changé.
- **Attendre la publication avant de répondre** : après le push, suivre les check-runs de `main` jusqu'à la Release (`gh api repos/<owner>/<repo>/commits/<sha>/check-runs`, puis `releases/latest`), puis répondre avec la version publiée et le bloc de durées complet. **Nouvel APK publié** : donner dans la réponse le lien de téléchargement direct de l'APK sur GitHub (`browser_download_url` de la Release, jamais reconstruit à la main), pour que l'utilisateur le télécharge depuis son téléphone. (Règle du 12/12/2026.) Si un job échoue : lire le journal complet du job (`gh api …/actions/jobs/<id>/logs`, skill `publier`), à défaut la branche `ci-log` (`info.txt`), corriger et repousser dans la même intervention.
- **Commits : Conventional Commits** (22/12/2026), en français : `type(portée facultative): ce qui change pour l'utilisateur`, puis « Refs #N ». Types : `feat`, `fix`, `docs`, `test`, `ci`, `refactor`, `perf`, `style`, `chore` ; `!` après le type ou une ligne `BREAKING CHANGE: …` pour un changement cassant. **La version de la Release en découle** : cassant → majeure, `feat` → mineure, le reste → correctif.
- **Durées à chaque livraison** : en fin de réponse, ce bloc, avec des temps mesurés (`date +%s` au début et au push ; horodatages `started_at` / `completed_at` des check-runs et `published_at` de la Release), jamais estimés :
  ```
  Prompt à 15h27 :
  <ce qui a été fait, ex. 3 nouveautés, 2 corrections> … 3 min
  Tests, déploiement … 2 min
  Total : 5 min (à 15h32)
  ```
  Le bloc est complet dans la réponse (version publiée comprise). Juste avant lui, une ligne **« Pas vérifié : … »** : ce qui n'a pas été vérifié et les risques restants (ou « rien »), en une ou deux lignes (règle du 16/12/2026). Sans Release (tests ou doc seuls), « Tests, déploiement » = jusqu'à la fin des jobs de `main`.

## Skills
Les skills de `.claude/skills/` (copie de `littleyellowboy/claude-skills`, à ne pas modifier ici) détaillent ces règles : `charte-ui` (charte graphique commune), `traiter-demande` (workflow de bout en bout), `revue-securite`, `tests`, `documentation`, `publier` (CI, Release, durées), `donnees-utilisateur` ; et les skills externes `ext-frontend-design` (direction visuelle), `ext-ux-designer` (audit UX avant toute livraison d'interface) et `ext-caveman` (réponses ultra-courtes, seulement sur demande). Les utiliser à chaque intervention. En cas d'écart, ce fichier prime.
