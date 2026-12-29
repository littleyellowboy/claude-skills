---
name: charte-ui
description: Charte graphique commune à toutes les applis de l'utilisateur, style « encre et papier » - couleurs (clair et sombre), polices Barlow et Barlow Condensed embarquées, espacements, composants (en-tête, boutons, lignes de liste, champs, panneaux colorés, fenêtre de confirmation qui remplace alert et confirm natifs), icône d'appli commune (fond encre, traits papier, un seul trait rouge corail), un accent propre à chaque appli, version Flutter. À utiliser pour tout changement d'interface, toute nouvelle appli, nouvel écran ou nouveau logo, et pour aligner une appli existante sur la charte.
---

# Charte commune « encre et papier »

Choisie par l'utilisateur le 11/12/2026 : **même base partout, un accent par appli**. Elle prime sur les goûts du moment et sur le skill `ext-frontend-design`, qui sert seulement à la décliner ou à la faire évoluer (avec accord). Pour dessiner un écran dans cette charte : `ext-impeccable` (hiérarchie, composition, finition) et `ext-emil-design` (mouvement, toucher). Audit de chaque écran avec `ext-ux-designer`.

## Principes
1. **Encre sur papier** : fond papier neutre, texte encre, aligné à gauche. Pas de barre d'en-tête colorée : le titre (Barlow Condensed) est posé sur le papier.
2. **Une seule audace par écran** : l'élément dominant (score, total, plat du jour…) porte la couleur et les gros chiffres ; tout le reste reste calme.
3. **Listes en lignes**, séparées par un trait fin, pas de cartes identiques empilées. Une carte seulement quand elle regroupe vraiment quelque chose.
4. **Pas d'étiquettes en capitales**, pas d'emoji à la place d'icônes, pas de dégradés décoratifs.
5. **Un seul bouton principal par écran** (accent plein) ; les autres en bordure.
6. **Accessibilité intégrée** : texte ≥ 17 px, contraste ≥ 4.5:1 (vérifié pour toutes les couleurs ci-dessous), cibles ≥ 44 px, focus visible, `touch-action: manipulation`, encoche (`safe-area`), mouvement réduit respecté, la couleur n'est jamais le seul signal.
7. **Clair et sombre** suivent le réglage du téléphone.
8. **Jamais de fenêtre native** (`alert()`, `confirm()`, `prompt()`, `AlertDialog` Material brut) : toujours la fenêtre de la charte ci-dessous. (Choix de l'utilisateur du 13/12/2026.)

## Fenêtre de confirmation / d'information
- Web : `dialogue.js` (à côté de ce fichier, à copier tel quel avec `charte.css`) ; styles `.ch-dialogue` dans `charte.css`. Flutter : `demander()` dans `flutter.md`.
- `await demander(message, { titre, oui, non, danger })` → `true` seulement sur le bouton d'action ; `await informer(message, { titre, ok })`.
- Rédaction : **titre = la question** (« Supprimer cette partie ? »), message = la conséquence (« Elle sera retirée de l'historique, sans retour possible. »), bouton d'action = **le verbe** (« Supprimer », « Terminer »), jamais « OK / Oui » quand un verbe existe.
- Comportement : `<dialog>` modal (`role="alertdialog"`, titre et message reliés par `aria-labelledby` / `aria-describedby`) ; téléphone : posée en bas, boutons sous le pouce ; écran large (≥ 600 px) : au centre. Échap, retour Android, clic sur le fond ou « Annuler » = non. `danger: true` → bouton rouge et focus sur « Annuler ». Texte par `textContent` seulement.
- Dans l'appli : fermer les fenêtres ouvertes à chaque changement d'écran (`for (const d of document.querySelectorAll('dialog[open]')) d.close();`), pour qu'aucune réponse n'agisse sur un autre écran. Les actions qui attendent la réponse deviennent `async`.
- Ajouter `dialogue.js` à la liste de cache du service worker. Tests de parcours : un dialogue natif = erreur (`page.on('dialog')`) ; tester Échap, fond, Annuler, action, focus.

## Couleurs
| Rôle | Clair | Sombre |
|---|---|---|
| Papier (fond) | `#F5F6F8` | `#14171D` |
| Surface (champ, bouton secondaire) | `#FFFFFF` | `#1C2028` |
| Encre (texte) | `#161A23` | `#E8EAEE` |
| Graphite (texte secondaire) | `#5A6172` | `#A3AAB8` |
| Trait (séparateur) | `#DADFE7` | `#2C323C` |
| Bord de champ (≥ 3:1) | `#7C8494` | `#6B7383` |
| OK / Danger / Attention | `#1E7A45` / `#B42318` / `#8A5A00` | `#6FCF97` / `#FF8A7A` / `#F2C46B` |
| Série 1–6 (joueurs, catégories, graphiques ; texte blanc) | `#2B5BA8` `#B23A2B` `#24734A` `#43385A` `#8A5A12` `#0E6B73` | identiques |

**Accent par appli** (boutons principaux, liens, focus) :
| Appli | Clair | Sombre |
|---|---|---|
| Quests (enhanced-todos) | `#2160C4` | `#7EA8F0` |
| catolog | `#B4372F` | `#F08A7E` |
| yummy-app | `#42624F` | `#8FC09E` |
| scores-app | encre `#161A23` (les couleurs de série font le reste) | `#E8EAEE` |
| live-translate | `#0E6B73` | `#5CC2CB` |
Nouvelle appli : choisir un accent qui tient 4.5:1 sur le papier et sous du texte blanc, le demander à l'utilisateur, l'ajouter ici.

## Écrans à images (affiches, photos, couvertures)
Accord de l'utilisateur du 29/12/2026, sur maquettes (« oui go, code l'accueil Séries et la fiche, mais fais tout non ? »). Pour une appli dont le contenu **est** une image ; une appli de listes ou de chiffres garde les règles ci-dessus. Première appli : catolog.

L'image devient l'audace de l'écran ; tout le reste se tait.
1. **Titre d'onglet** : Barlow Condensed 700, 2.7 rem (2.3 rem si 5 icônes ou plus sur un petit écran), aligné à gauche, sans trait dessous ni bulle de nombre à côté.
2. **Barre d'onglets** : papier à 92 % avec flou, 76 px, sans trait ; onglet actif = pastille neutre (encre à 13 %) autour de l'icône, texte encre. Pas d'accent : il est gardé pour les actions.
3. **Carte « Reprendre »** (en haut de l'onglet) : image pleine carte, 372 px de haut, rayon 26, débord de 8 px ; dégradé de la couleur `nuit` de l'image sous le texte ; titre blanc 3.1 rem au plus, une ligne d'information, avancement en segments, une seule action (pilule blanche, 50 px). L'action se défait (« Annuler ») au lieu de demander une confirmation. Sans image : 220 px de haut. **Plusieurs œuvres** : une carte à la fois, glissée au doigt (`scroll-snap`, hauteur identique, points dessous, ‹ › à la souris) ; le mouvement est lié au défilement (`view-timeline` : la carte recule, l'image va moins vite, le texte plus vite), jamais une animation lancée à côté du doigt. Seulement là où l'on reprend quelque chose (séries, films), pas dans tous les onglets. **Écran large (600 px et plus, téléphone ouvert compris)** : toute la largeur du contenu, affiche à droite fondue vers le texte, titre, info et action à gauche (retour du 29/12/2026 : une carte limitée à 640 px laissait un vide).
4. **Rangées** : affiches de 124 px, rayon 14, ombre courte (`0 10px 22px -10px`), par défaut aucun badge ni bandeau **sur** l'affiche (l'affichage compact choisi par l'utilisateur passe avant) ; dessous : avancement, titre 600, une ligne graphite. « Tout voir » en graphite, sans nombre ni flèche (le nombre est dit dans l'`aria-label`).
5. **Pas de grands chiffres de classement** (1, 2, 3…) à côté des affiches : essayés puis retirés par l'utilisateur (« finalement, enlève les 1,2,3,... j'aime pas », 29/12/2026).
   **Écart entre les sections** : un seul, environ 23 px visibles, mesuré du bas du contenu au haut du titre. Une ligne de titre a la hauteur de son texte ; ses boutons gardent 44 px pour le doigt par des marges négatives. Vérifier aussi le bas de page (28 px au-dessus de la barre).
6. **Fiche** : image sur toute la largeur, sans texte dessus si la source en donne une ; titre blanc posé en bas de l'image (4.5 rem au plus, plus petit s'il est long, 3 lignes au plus) ; infos à la suite séparées par « · ».
7. **Fond teinté** : la teinte (et elle seule) vient de l'image ; saturation et luminosité fixées par le code (papier clair 96 %, sombre 10 %), donc texte ≥ 4.5:1 pour toutes les teintes, vérifié par un test. Image grise : papier ordinaire. En quittant la fiche, le papier ordinaire revient.
8. **Chiffres** : notes et avancement en gros chiffres (Barlow Condensed), légende dessous ; accent seulement pour la note de l'utilisateur.
9. **Actions secondaires** à plat, icône et mot côte à côte, 52 px ; bouton principal 58 px, rayon 18.
10. **Listes numérotées** (épisodes, chapitres) : numéro en Barlow Condensed à gauche, ligne grisée quand c'est vu.
11. **Icône seule** : réservée aux gestes connus de tous (loupe, réglages, cloche). Une fonction propre à l'appli s'écrit en toutes lettres : une lune seule pour « Que regarder ce soir ? » n'a pas été trouvée.
12. **Oui / non d'une ligne** : un interrupteur (`role="switch"`, 52 × 32 px, toute la ligne se touche), pas un bouton « Ignorer » / « Ne plus ignorer ».
13. **Toucher** : à l'appui, l'élément se réduit à 97 % (160 ms), rien d'autre ne bouge ; mouvement réduit respecté.

## Icône d'appli
Même famille pour toutes les applis (comme Scores et catolog ; choix de l'utilisateur du 14/12/2026) :
- **Fond encre `#161A23`**, en clair comme en sombre. Carré à coins arrondis (`rx` 112 sur 512) pour les aperçus ; PNG d'écran d'accueil **pleins** (sans coins transparents) : Android et iPhone découpent leur forme, des coins transparents laissent un liseré.
- **Pictogramme au trait** : traits papier `#F5F6F8`, épaisseur 34 sur 512, bouts et angles arrondis, sans remplissage, ombre ni dégradé.
- **Un seul trait d'accent, rouge corail `#FF8A7A` pour toutes les applis** (comme Scores et Quests ; catolog : `#F08A7E`, très proche), **pas** l'accent propre de l'appli : c'est ce rouge qui fait la famille. Précision de l'utilisateur du 14/12/2026 (« à la place du bleu ça devrait être du rouge »). C'est l'élément qui « agit » (le trait qui barre les bâtons, le livre penché, la ligne qui s'écrit). Tout le reste en papier.
- Dessin dans un carré de 512, centré, lisible à 48 px. Icône adaptative Android : fond = encre, premier plan = même dessin réduit à 0,15 et décalé de 15,6 dans 108 dp (zone sûre des masques ronds).
- Source unique : un SVG dans le dépôt ; les PNG en sont régénérés après chaque retouche.

## Typographie
- **Barlow Condensed** 600/700 : titres d'écran, gros chiffres (`.chiffre`, chiffres tabulaires).
- **Barlow** 400/500/600 : tout le reste. Taille de base 17 px, petit texte 0.9 rem minimum.
- Polices **embarquées** dans l'appli (dossier `polices/` de ce skill, licence OFL à copier avec) : jamais de Google Fonts ni de CDN (hors ligne, CSP).

## Appliquer à une appli web (HTML/CSS)
1. Copier `charte.css` et `polices/` (avec `OFL.txt`) dans le dossier web de l'appli ; charger `charte.css` **avant** le CSS de l'appli.
2. Dans le CSS de l'appli : `:root { --accent-clair: …; --accent-sombre: …; }` (table ci-dessus).
3. CSP : ajouter `font-src 'self'` (et rien d'autre).
4. Remplacer les couleurs, polices et tailles en dur de l'appli par les variables de `charte.css` ; utiliser ses composants (`ch-entete`, `ch-bouton`, `ch-ligne`, `ch-avant`, `ch-champ`, `ch-panneau`…) ou faire pointer les classes existantes sur les mêmes variables. Copier aussi `dialogue.js` et remplacer chaque `alert()` / `confirm()` / `prompt()`.
5. Garder la structure, la navigation (`docs/NAVIGATION.md`) et les « choix d'interface validés » : la charte change l'apparence, pas le fonctionnement.
6. Captures avant / après à 400 px, clair **et** sombre, audit `ext-ux-designer`, envoi à l'utilisateur.
7. Doc : noter dans `docs/DOCUMENTATION.md` (choix validés) « Charte commune encre et papier (skill charte-ui), accent … ».

**Quests** : la charte commune devient la charte **par défaut** ; les 9 chartes existantes (Pokédex, Nuit…) restent au choix dans Paramètres > Apparence. Un utilisateur qui en avait choisi une la garde.

## Appliquer à une appli Flutter
Voir `flutter.md` (thème Material 3 avec les mêmes valeurs et les polices en assets).

## Faire évoluer la charte
Une évolution (nouvelle couleur, nouveau composant) se fait **dans ce skill** (repo `claude-skills`), avec accord de l'utilisateur, puis est recopiée dans toutes les applis. Jamais de variante locale dans un projet. `apercu.html` montre tous les composants : le capturer après chaque évolution.
