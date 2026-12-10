---
name: revue-securite
description: Revue de sécurité obligatoire avant tout push qui ajoute ou modifie du code (appli, scripts, workflows CI) - échappement HTML, validation des données externes, réseau et CSP, secrets, Android, GitHub Actions, dépendances, tests de sécurité avec mutation. Produit la ligne « Revue de sécurité » du journal de docs/DOCUMENTATION.md. À utiliser aussi quand l'utilisateur demande un audit de sécurité.
---

# Revue de sécurité

Faite **avant le push**, sur tout le code ajouté ou modifié. Résultat noté dans le journal de `docs/DOCUMENTATION.md` (voir la fin). Le build échoue si la ligne manque.

## Les 8 points
1. **Entrées** : tout texte venant de l'utilisateur, d'un import, d'une base téléchargée ou du réseau est échappé avant d'entrer dans du HTML (attributs compris : `class`, `title`…). Jamais d'`innerHTML` avec une donnée brute, jamais d'`eval` / `new Function` / gestionnaire inline construit à partir de données. Préférer `textContent`.
2. **Validation** : toute donnée externe (import, stockage, base téléchargée, champ de formulaire, données venues du natif) est validée strictement : types, bornes, longueurs, listes autorisées, motifs (`^…$`), dates réelles, pas de clé `__proto__` / `constructor` / `prototype`. Objets reconstruits champ par champ. Une donnée invalide ne remplace jamais une donnée valide.
3. **Réseau** : seulement les domaines nécessaires, en HTTPS, sans identifiants (`credentials: 'omit'`), taille maximale, empreinte SHA-256 vérifiée. CSP stricte dans la page, élargie au strict minimum (jamais `*`, jamais `unsafe-eval`).
4. **Secrets** : aucun jeton, mot de passe, clé ni donnée personnelle dans le code, les journaux, les notifications ou un repo public. Clés de signature et mots de passe uniquement dans les **secrets GitHub** (+ une copie de secours chez l'utilisateur). Secret commité un jour : le retirer de tout l'historique, supprimer les anciennes Releases qui le contiennent, changer ce qui peut l'être.
5. **Mobile / build** : pas de nouvelle permission, activité ou fournisseur exporté sans nécessité ; intents explicites, `PendingIntent` immuables ; validation refaite côté natif.
6. **CI** : actions épinglées par **SHA** (version en commentaire), `permissions: {}` au niveau du workflow puis le minimum par job, `persist-credentials: false` sur chaque checkout, jeton donné seulement aux étapes qui en ont besoin, pas de `pull_request_target`, aucun code tiers exécuté (sources externes lues comme du texte, jamais `npm install` / `eval` / `require` dessus).
7. **Dépendances** : `npm audit` à 0 (vérifié par la CI) ; pas de nouvelle dépendance sans raison.
8. **Tests de sécurité** : chaque protection a un test qui prouverait la faille (noms piégés du type `"><img src=x onerror=alert(1)>`, données piégées dans le stockage, bases piégées), et on vérifie qu'il **échoue si la protection est retirée** (mutation : casser, lancer le test, constater l'échec, remettre).

## Méthode
- Lister les fichiers touchés (`git diff --name-only`), puis passer chaque point qui s'applique. Un point sans objet se dit (« pas de réseau touché »).
- Chercher les motifs à risque dans le diff : `innerHTML`, `outerHTML`, `insertAdjacentHTML`, `eval`, `Function(`, `on…=` construits, `fetch(`, `JSON.parse` sans validation derrière, `uses:` sans SHA, `secrets.`.
- Toute faille trouvée est corrigée avant le push, avec son test.

## Ligne du journal
Dans l'entrée datée du journal de `docs/DOCUMENTATION.md`, une ligne qui commence exactement par `Revue de sécurité :` :

```
Revue de sécurité : nouveau champ « note » échappé (textContent) et validé (texte ≤ 500 car.) à l'import ; test d'injection ajouté, vérifié par mutation. Pas de réseau ni de dépendance touchés. Risque restant : aucun.
```

Elle dit : ce qui a été vérifié, ce qui a été trouvé et corrigé, les risques restants.
