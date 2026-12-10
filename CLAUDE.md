# Règles de travail — repo des pratiques (skills Claude)

Ce repo contient le plugin `pratiques-dev` (marketplace `pratiques-claude`). Il ne contient pas d'appli.

- Répondre en **français, court**.
- **Une règle = un seul endroit** : chaque règle vit dans le skill qui la concerne (voir le tableau du README). Le modèle `skills/demarrer-projet/modeles/CLAUDE.modele.md` reprend les règles en version complète, parce qu'il est copié dans chaque projet : toute règle changée dans un skill est aussi changée dans ce modèle, dans le même commit.
- Format d'un skill : `plugins/pratiques-dev/skills/<nom>/SKILL.md`, en-tête YAML avec seulement `name` (minuscules, tirets, = nom du dossier) et `description` (en français, dit **quoi** et **quand** l'utiliser, sans chevrons, ≤ 1024 caractères). Corps < 500 lignes ; détails longs dans des fichiers à côté.
- Un skill doit tenir seul (importable seul sur claude.ai) : il peut citer un autre skill par son nom, pas par un chemin de fichier.
- **Doute, quel qu'il soit** : demander à l'utilisateur avant de continuer (question courte avec une proposition). Ne jamais deviner.
- **Skill tiers** : copié dans `skills/ext-<nom>/` (préfixe `ext-` = externe ; sans préfixe = skills de l'utilisateur) (jamais de marketplace tierce dans les projets), sans hooks ni code exécuté, avec sa licence et un `NOTICE.md` (origine, commit, modifications). Lu en entier avant d'être copié.
- Les modèles s'appellent `*.modele.md` (jamais `CLAUDE.md` : il serait lu comme règles de ce repo).
- À chaque changement : monter la version dans `plugins/pratiques-dev/.claude-plugin/plugin.json` **et** `.claude-plugin/marketplace.json`, puis `claude plugin validate .`.
- **Puis recopier dans les projets équipés** (les sessions cloud ne chargent que `.claude/skills/` du projet) : `scripts/copier-dans-projet.sh <projet>` pour chacun, commit « Skills mis à jour (vX) [skip ci] » sur `main`. Projets équipés : enhanced-todos, scores-app, catolog, yummy-app, live-translate.
- Toute nouvelle règle vient d'un choix validé par l'utilisateur ; la dater dans le modèle de `CLAUDE.md`.
