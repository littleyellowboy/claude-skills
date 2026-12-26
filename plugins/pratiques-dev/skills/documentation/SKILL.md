---
name: documentation
description: Mettre à jour la documentation d'un projet dans le même commit que le code - docs/DOCUMENTATION.md (réécrite, journal daté avec la ligne « Revue de sécurité »), docs/NOUVEAUTES.md (notes de version copiées dans la Release), docs/NAVIGATION.md (maquette qui fait foi), CLAUDE.md, README développeurs, contrôle doc-check de la CI, [sans-doc] et [skip ci]. À utiliser avant chaque commit qui change du code ou une règle.
---

# Documentation (dans le même commit que le code)

## Les fichiers
- **`CLAUDE.md`** (racine) : règles de travail, lues automatiquement par Claude. Toute nouvelle règle validée par l'utilisateur y est ajoutée **avec sa date**.
- **`docs/DOCUMENTATION.md`** : la doc complète et à jour : état et version, fonctionnement, données, **choix validés**, sécurité, tests (nombre), **journal daté** avec la ligne « Revue de sécurité ». **Réécrite pour rester juste**, pas seulement complétée.
- **`docs/NOUVEAUTES.md`** : une section `## Titre` **en haut** par version, ce qui change **pour l'utilisateur** (pas de détail technique). La CI la copie dans la Release.
- **`docs/NAVIGATION.md`** (si interface) : maquette de navigation qui **fait foi** : schéma Mermaid + tableaux écran → bouton → destination + règles du bouton retour. Modifiable par l'utilisateur depuis son téléphone. Si elle diffère de l'appli : résumer les différences à l'utilisateur, puis aligner l'appli dessus. Toute évolution de navigation met ce fichier à jour.
- **Repo `littleyellowboy/architecture`** (privé, commun à tous les projets) : vérifié à la fin de chaque livraison, corrigé si la fiche de l'appli ou le schéma n'est plus juste (skill `traiter-demande`, étape 12 ; 26/12/2026).
- **`README.md`** pour développeurs : structure, commandes, CI.

## Entrée du journal (docs/DOCUMENTATION.md)
```
### 2026-12-03 — Notes sur les objectifs (Refs #42)
- Ajout d'un champ « note » sur chaque objectif, exporté et importé.
- Tests : +3 unitaires (validation), +1 parcours (saisie). Total : 148.
Revue de sécurité : … (voir skill revue-securite)
```

## Notes de version (docs/NOUVEAUTES.md)
```
## Notes sur les objectifs
- Chaque objectif peut maintenant avoir une note ([#12](https://github.com/OWNER/REPO/issues/12)).
```
Chaque ligne **renvoie à son issue** par un lien complet `[#N](https://github.com/OWNER/REPO/issues/N)` (la Release s'affiche aussi hors de GitHub, où `#N` seul n'est pas un lien). (Règle du 15/12/2026.)

## Contrôle automatique
`scripts/commun/doc-check.mjs`, job « doc » de la CI : si du code change sans `docs/DOCUMENTATION.md`, sans `docs/NOUVEAUTES.md` ou sans nouvelle ligne `Revue de sécurité :`, le build échoue.
- Exception rare : `[sans-doc]` dans le message de commit, pour un changement sans effet visible ni nouveau code, **justifié** dans le message.
- Doc seule : commit avec `[skip ci]`.

## Principe
Une seule doc, dans le repo. Jamais de copie ailleurs : elle finirait périmée.
