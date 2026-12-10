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

**`CLAUDE.md` et skills** : le `CLAUDE.md` du projet est toujours lu, les skills seulement quand la tâche s'y prête. Le `CLAUDE.md` reste donc **complet** (modèle dans `demarrer-projet/modeles/CLAUDE.modele.md`) ; les skills donnent le détail (commandes, formats, exemples).

## Installer

**Claude Code (CLI, desktop, web)** — une fois :
```
/plugin marketplace add littleyellowboy/new-repo-instructions
/plugin install pratiques-dev@pratiques-claude
```
Les skills s'appellent ensuite `/pratiques-dev:traiter-demande`, etc., ou se déclenchent seuls.

**Par projet** (recommandé, aussi pour les sessions cloud) : le skill `demarrer-projet` dépose `.claude/settings.json` (copie de `modeles/settings.json`), qui déclare la marketplace et active le plugin pour quiconque ouvre le repo. Le repo étant privé, la session doit avoir accès à GitHub ; sinon, solution de repli : copier `plugins/pratiques-dev/skills/*` dans `.claude/skills/` du projet.

**claude.ai (appli, téléphone)** : zipper un dossier de skill (ex. `revue-securite/`) et l'importer dans les réglages de claude.ai (section Skills).

## Démarrer un projet

> Nouveau projet : (description en une phrase). Repo : (owner/repo) (privé). Utilise le skill demarrer-projet, puis applique CLAUDE.md à chaque intervention. On avancera petit à petit, une issue par demande. Réponds-moi en français, court (je lis sur téléphone).

Projet existant qui ne répond pas comme Quests : « Vérifie ce projet avec le skill demarrer-projet ».

## Faire évoluer les skills

Voir `CLAUDE.md` de ce repo.
