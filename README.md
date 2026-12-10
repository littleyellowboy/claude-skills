# Pratiques de développement avec Claude — skills

Règles et workflow mis au point sur le projet Quests (appli Android perso, novembre–décembre 2026), packagés en **skills Claude** réutilisables sur tous les projets. Choix validés à l'usage : les adapter au projet, sans en enlever sans raison.

## Contenu

```
.claude-plugin/marketplace.json        marketplace « pratiques-claude »
plugins/pratiques-dev/
  .claude-plugin/plugin.json           plugin « pratiques-dev »
  skills/
    demarrer-projet/                   nouveau projet, ou mise à niveau d'un projet existant
      SKILL.md
      modeles/                         CLAUDE.md complet, DOCUMENTATION, NOUVEAUTES, NAVIGATION, settings.json
    traiter-demande/SKILL.md           workflow de bout en bout, issues, bugs, principes
    revue-securite/SKILL.md            les 8 points + ligne « Revue de sécurité » du journal
    tests/SKILL.md                     unitaires, parcours 400 px, mutation, captures
    documentation/SKILL.md             DOCUMENTATION, NOUVEAUTES, NAVIGATION, doc-check
    publier/SKILL.md                   push, attente de la Release, ci-log, bloc de durées, archi CI
    donnees-utilisateur/SKILL.md       migrations, modèle unique, hors ligne, données de référence
    caveman/                           réponses ultra-courtes, sur demande (skill tiers, voir NOTICE.md)
```

| Ancienne section du README | Skill |
|---|---|
| 1. Principes, 2. Workflow, 3. Issues | `traiter-demande` |
| 4. Revue de sécurité | `revue-securite` |
| 5. Tests | `tests` |
| 6. Documentation | `documentation` |
| 7. Git, CI et publication, 8. Durées | `publier` |
| 9. Données de l'utilisateur (+ données de référence) | `donnees-utilisateur` |
| 10. Modèle de `CLAUDE.md`, vérifier un projet existant | `demarrer-projet` |
| (skill tiers de Julius Brussee) réponses ultra-courtes | `caveman` : « /caveman » ou « mode caveman », « mode normal » pour arrêter |

**`CLAUDE.md` et skills** : le `CLAUDE.md` du projet est toujours lu, les skills seulement quand la tâche s'y prête. Le `CLAUDE.md` reste donc **complet** (modèle dans `demarrer-projet/modeles/CLAUDE.modele.md`) ; les skills donnent le détail (commandes, formats, exemples).

## Installer (depuis le téléphone)

Les skills arrivent dans un projet par son fichier `.claude/settings.json` (copie de `plugins/pratiques-dev/skills/demarrer-projet/modeles/settings.json`) : chaque session ouverte sur ce projet, sur téléphone comme ailleurs, les charge toute seule. Ce repo est public pour que ça marche partout.

**Projet existant** : rien à faire s'il a déjà `.claude/settings.json` (enhanced-todos, scores-app, catolog, yummy-app, live-translate : fait le 10/12/2026). Pour le mettre aussi aux normes, dans une session du projet :
> Mets le projet aux normes.

**Projet existant sans le fichier**, ou **nouveau projet** (repo vide créé sur GitHub), dans une session du projet :
> Nouveau projet : (une phrase). Ajoute .claude/settings.json qui active pratiques-dev@pratiques-claude (marketplace GitHub littleyellowboy/claude-skills), puis démarre le projet.

(Pour un projet existant : remplacer « Nouveau projet : … » et « démarre le projet » par « mets le projet aux normes ».) Dès la session suivante, une demande normale suffit : les skills se déclenchent seuls.

**Sur un ordinateur** (Claude Code), pour les avoir dans tous les projets :
```
/plugin marketplace add littleyellowboy/claude-skills
/plugin install pratiques-dev@pratiques-claude
```
Mise à jour : `/plugin marketplace update pratiques-claude`.

## Faire évoluer les skills

Voir `CLAUDE.md` de ce repo.
