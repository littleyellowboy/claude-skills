---
name: donnees-utilisateur
description: Règles pour les données de l'utilisateur et l'évolution du modèle - ne jamais perdre de données, migrations faites une seule fois avec copie intacte, modèle de données unique, hors ligne d'abord, export/import validé, identifiant d'appli et clé de signature, données de référence dans un repo public séparé. À utiliser dès qu'une demande touche au stockage, au modèle de données, à un nouveau type d'élément, à l'import/export ou à des données externes.
---

# Données de l'utilisateur et évolutions

## Ne jamais perdre de données
- **Clés de stockage existantes gardées** (liste dans `CLAUDE.md` / la doc).
- Toute nouvelle structure passe par une **migration faite une seule fois** (drapeau dans la config), avec une **copie intacte** des données d'avant gardée à côté.
- Une donnée invalide ne remplace jamais une donnée valide.
- Tester la migration : données d'avant → données d'après, deuxième lancement sans effet, copie présente, données piégées refusées.

## Modèle de données unique
Ex. un objectif = libellé + mesure + répétition + alerte + sous-objectifs + état.
Nouveau type d'élément demandé :
1. **D'abord essayer de le faire entrer dans le modèle** (combinaison existante, ou nouvelle valeur facultative).
2. Si ça ne rentre pas : **en discuter avec l'utilisateur (évolutivité) avant de coder**.

## Hors ligne d'abord (appli mobile)
Tout marche sans réseau. Seule la mise à jour des données externes l'utilise ; sans connexion, message clair (« pas de connexion internet ») et rien n'est cassé.

## Identifiant d'appli et clé de signature
**Ne jamais les changer** : la mise à jour serait refusée et les données perdues. La clé vit uniquement dans les secrets GitHub (+ copie de secours chez l'utilisateur).

## Export / import
Sauvegarde exportable ; import **validé strictement** (skill `revue-securite`, point 2), avec **confirmation** avant de remplacer.

## Données de référence (listes, catalogues, libellés externes)
- **Jamais en dur dans le code**, jamais de fichier de données modifié à la main.
- Elles vivent dans un **repo public séparé**, construit par ses propres scripts et sa CI : sources lues comme du texte, validation stricte, manifeste avec empreintes SHA-256.
- L'appli les télécharge et vérifie (HTTPS, taille max, empreinte).
- Notification (issue qui mentionne le propriétaire) à chaque nouvelle publication ou échec.
- `tests/fixtures/` en garde une copie figée pour les tests uniquement.
