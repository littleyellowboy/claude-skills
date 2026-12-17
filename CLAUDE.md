# Règles de travail — repo des pratiques (skills Claude)

Ce repo contient le plugin `pratiques-dev` (marketplace `pratiques-claude`). Il ne contient pas d'appli.

- Répondre en **français, court**.
- **Une règle = un seul endroit** : chaque règle vit dans le skill qui la concerne (voir le tableau du README). Le modèle `skills/demarrer-projet/modeles/CLAUDE.modele.md` reprend les règles en version complète, parce qu'il est copié dans chaque projet : toute règle changée dans un skill est aussi changée dans ce modèle, dans le même commit.
- Format d'un skill : `plugins/pratiques-dev/skills/<nom>/SKILL.md`, en-tête YAML avec seulement `name` (minuscules, tirets, = nom du dossier) et `description` (en français, dit **quoi** et **quand** l'utiliser, sans chevrons, ≤ 1024 caractères). Corps < 500 lignes ; détails longs dans des fichiers à côté.
- Un skill doit tenir seul (importable seul sur claude.ai) : il peut citer un autre skill par son nom, pas par un chemin de fichier.
- **Doute, quel qu'il soit** : demander à l'utilisateur avant de continuer (question courte avec une proposition). Ne jamais deviner.
- **Skill tiers** : copié dans `skills/ext-<nom>/` (préfixe `ext-` = externe ; sans préfixe = skills de l'utilisateur) (jamais de marketplace tierce dans les projets), sans hooks ni code exécuté, avec sa licence et un `NOTICE.md` (origine, commit, modifications). Lu en entier avant d'être copié.
- Les modèles s'appellent `*.modele.md` (jamais `CLAUDE.md` : il serait lu comme règles de ce repo).
- **Publier avec `scripts/publier.sh [mineure|correctif] "message"`**, jamais à la main : il commite, prend le numéro de version suivant celui **déjà sur GitHub** (dans `plugin.json` **et** `marketplace.json`), valide avec `claude plugin validate .` et pousse sur `main` ; si une autre session a poussé entre-temps, il se remet à jour et reprend le numéro suivant. Ne pas changer la version à la main. (Règle du 17/12/2026 : deux sessions avaient pris la même version.)
- **Pas de recopie dans les projets** : chaque session d'un projet met ses skills à jour au début de l'intervention (skill `traiter-demande`). Projets équipés : enhanced-todos, scores-app, catolog, yummy-app, live-translate. (Règle du 17/12/2026, remplace la recopie dans les 5 projets après chaque changement.)
- **Scripts de CI communs** (`ci/`) : tests `node --test ci/tests/*.test.mjs` avant de publier ; un changement de comportement se signale dans la réponse (il touche les CI de tous les projets à leur prochaine intervention).
- Toute nouvelle règle vient d'un choix validé par l'utilisateur ; la dater dans le modèle de `CLAUDE.md`.
