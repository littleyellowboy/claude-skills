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
   - Si la livraison précédente n'a pas été vérifiée : vérifier la CI et la Release (skill `publier`).
   - Démarrer le chrono : `date +%s > /tmp/t0`.
2. **Issue** : une par demande (voir plus bas).
3. **Code + test** qui couvre le changement (skill `tests`). Données de l'utilisateur ou modèle de données touchés : skill `donnees-utilisateur`.
4. **Revue de sécurité** (skill `revue-securite`), notée dans le journal de la doc.
5. **Doc dans le même commit** (skill `documentation`).
6. **Tests rapides en local** (syntaxe + unitaires, ~20 s). Parcours navigateur en local seulement pour un changement d'interface, une capture ou un échec à reproduire.
7. **Capture d'écran** à 400 px de large pour tout changement d'interface ; avant / après côte à côte pour une retouche visuelle. L'envoyer à l'utilisateur. Changement d'interface : il suit la **charte commune** (skill `charte-ui`) ; **audit avec le skill `ext-ux-designer`** sur la capture et le code, défauts corrigés avant le push.
8. **Commit + push sur `main`**, message en français, « Refs #N » (skill `publier`).
9. **Attendre la CI jusqu'à la Release**, puis répondre avec la version publiée et le bloc de durées. Job en échec : lire le journal (branche `ci-log`), corriger, repousser dans la même intervention.
10. **Mettre à jour l'issue** : « Ce que j'ai fait », « Version ».

**Regrouper** plusieurs demandes dans un même push quand c'est possible : une seule attente de CI.

## Issues GitHub
- **Une issue par demande.** Étiquettes : `nouveau`, `changement`, `bug`, `dev`, `action requise` (rouge).
- **Corps** :
  ```
  ## Prompt
  (les mots exacts de l'utilisateur)

  ## Ce que j'ai fait
  (ce qui a changé, pour l'utilisateur ; cause en une phrase si c'est un bug)

  ## Version
  v1.0.N
  ```
- Créer : `gh api repos/OWNER/REPO/issues -f title=… -f body=… -f "labels[]=bug"`.
- Les commits citent l'issue (`Refs #N`) mais **ne la ferment jamais** : l'utilisateur clôture. **Issue clôturée = validée.**
- L'utilisateur **commente** une issue (ça ne correspond pas) : corriger, puis mettre l'issue à jour (commentaire + version).
- **Action requise** : quand l'utilisateur doit répondre, décider ou tester quelque chose de précis, poser l'étiquette `action requise` avec un commentaire qui dit exactement quoi faire ; la retirer dès qu'il a répondu.
- Pas de tableau « à valider » en fin de réponse : les issues ouvertes suffisent (l'utilisateur les suit dans un tableau GitHub Project, ajout automatique des issues du repo).

## Bug signalé
1. Le **reproduire d'abord** avec les données réelles (captures, transcript).
2. Donner la **cause en une phrase**. Si ce n'est pas un bug, le dire.
3. Corriger, et ajouter **le test qui l'aurait vu** (vérifier qu'il échoue sans la correction).
