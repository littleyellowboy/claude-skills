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
      modeles/                         CLAUDE.md complet, DOCUMENTATION, NOUVEAUTES, NAVIGATION
    traiter-demande/SKILL.md           workflow de bout en bout, issues, bugs, principes
    revue-securite/SKILL.md            les 8 points + ligne « Revue de sécurité » du journal
    tests/SKILL.md                     unitaires, parcours 400 px, mutation, captures
    documentation/SKILL.md             DOCUMENTATION, NOUVEAUTES, NAVIGATION, doc-check
    publier/SKILL.md                   push et PR par issue (pr-issue.mjs), attente de la Release, ci-log, forme de la réponse (bilan.mjs), archi CI
    donnees-utilisateur/SKILL.md       migrations, modèle unique, hors ligne, données de référence
    charte-ui/                         charte graphique commune « encre et papier » (CSS, fenêtre de confirmation, polices, Flutter, aperçu)
    ext-caveman/                       externe : réponses ultra-courtes, sur demande (voir NOTICE.md)
    ext-emil-design/                   externe (Emil Kowalski) : mouvement, gestes, rendu natif sur téléphone (4 skills regroupés)
    ext-impeccable/                    externe (Paul Bakaus) : exigence visuelle, une fiche par intention (copie partielle, sans programme)
    ext-frontend-design/               externe (Anthropic) : direction visuelle, refonte d'interface
    ext-ux-designer/                   externe : audit UX/accessibilité, conception d'écrans (copie partielle)
scripts/copier-dans-projet.sh          copie les skills dans .claude/skills/ d'un projet
scripts/publier.sh                     commit + push sur main avec le numéro de version suivant (sans collision)
ci/                                    scripts de CI communs (doc-check, appli-changee, ci-check, audit-pub), copiés dans scripts/commun/ des projets qui ont un ci.config.json ; tests : node --test ci/tests/*.test.mjs
```

La **charte commune** (`charte-ui`) donne le même style à toutes les applis, avec un accent par appli (choix du 11/12/2026).

Les skills **externes** (copiés d'un autre auteur) ont le préfixe `ext-` ; les autres sont les tiens.

| Ancienne section du README | Skill |
|---|---|
| 1. Principes, 2. Workflow, 3. Issues | `traiter-demande` |
| 4. Revue de sécurité | `revue-securite` |
| 5. Tests | `tests` |
| 6. Documentation | `documentation` |
| 7. Git, CI et publication, 8. Forme de la réponse | `publier` |
| 9. Données de l'utilisateur (+ données de référence) | `donnees-utilisateur` |
| 10. Modèle de `CLAUDE.md`, vérifier un projet existant | `demarrer-projet` |
| Charte graphique commune « encre et papier » | `charte-ui` |
| (externe, Anthropic) direction visuelle d'une interface | `ext-frontend-design` |
| (externe, Paul Bakaus) hiérarchie, composition, typographie, couleur, finition | `ext-impeccable` |
| (externe, Emil Kowalski) animations, gestes, rendu natif sur téléphone | `ext-emil-design` |
| (externe, Szilárd Hajba) audit UX et accessibilité | `ext-ux-designer` |
| (externe, Julius Brussee) réponses ultra-courtes | `ext-caveman` : « /ext-caveman » ou « mode caveman », « mode normal » pour arrêter |

**`CLAUDE.md` et skills** : le `CLAUDE.md` du projet est toujours lu, les skills seulement quand la tâche s'y prête. Le `CLAUDE.md` reste donc **complet** (modèle dans `demarrer-projet/modeles/CLAUDE.modele.md`) ; les skills donnent le détail (commandes, formats, exemples).

## Installer (depuis le téléphone)

Les sessions cloud (téléphone, claude.ai/code) ne chargent **que les skills commités dans le projet**, dans `.claude/skills/` : elles n'installent pas les plugins déclarés dans `.claude/settings.json`. Chaque projet a donc une **copie** des skills, faite par `scripts/copier-dans-projet.sh` (fichier `.claude/skills/SOURCE.md` : version copiée). La seule source reste ce repo : on ne modifie jamais la copie.

**Projets équipés** (le 10/12/2026) : enhanced-todos, scores-app, catolog, yummy-app, live-translate. Rien à faire : au début de chaque intervention, Claude remet à jour la copie du projet depuis ce repo (skill `traiter-demande`). Après un changement de ce repo, il n'y a rien à recopier : chaque projet se met à jour à sa prochaine intervention.

**Mettre un projet aux normes**, dans une session du projet :
> Mets le projet aux normes.

**Nouveau projet ou projet pas encore équipé** (repo créé sur GitHub), dans une session du projet :
> Nouveau projet : (une phrase). Copie les skills de github.com/littleyellowboy/claude-skills dans .claude/skills avec son script copier-dans-projet.sh, puis démarre le projet.

Puis l'ajouter à la liste ci-dessus et dans `CLAUDE.md`.

**Sur un ordinateur** (Claude Code en local), le plugin s'installe aussi pour tous les projets :
```
/plugin marketplace add littleyellowboy/claude-skills
/plugin install pratiques-dev@pratiques-claude
```

## Faire évoluer les skills

Voir `CLAUDE.md` de ce repo.
