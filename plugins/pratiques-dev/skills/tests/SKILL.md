---
name: tests
description: Écrire, organiser et lancer les tests d'un projet - unitaires node:test, parcours dans un vrai navigateur (playwright-core, 400 px, en parallèle), horloge et fuseau imposés, fixtures, tests de mutation, captures d'écran avant/après. À utiliser pour toute évolution ou correction (chacune ajoute ou adapte un test), pour reproduire un bug, ou pour faire une capture d'interface.
---

# Tests

**Toute évolution ou correction ajoute ou adapte un test.** Un bug corrigé = le test qui l'aurait vu.

## Organisation
- **Unitaires** (`tests/unit/`, `node:test`) : moteurs, validation, modèle de données, migrations, scripts, et la structure même du projet (CI, manifeste, page).
- **Parcours dans un vrai navigateur** (`tests/e2e/`, Chrome sans interface via `playwright-core`, largeur 400 px) : **un fichier par fonctionnalité**. Outils communs dans `tests/e2e/outils.js` : serveur local sur 127.0.0.1, ouverture de la page, données de test, faux module natif. Lancés **en parallèle** (`--test-concurrency=4`) : chaque fichier a son serveur et son navigateur.
- **Parcours sur un téléphone Android virtuel** (applis natives ou Flutter, règle du 17/12/2026) : job `e2e` de la CI, émulateur API 34 (`reactivecircus/android-emulator-runner`, KVM activé), **seulement quand l'appli change** (minutes GitHub). Flutter : `integration_test/` lancé par `flutter drive` avec `test_driver/`, captures `binding.takeScreenshot` rangées dans `captures/` (noms filtrés) et déposées en artefact `captures-e2e` (7 jours), à joindre à l'issue. Le natif tourne pour de vrai (traduction, stockage…) ; seuls ce qui exige une personne (voix, choix dans la feuille de partage) est simulé. La Release attend ce job. Pas lancé en local (pas d'émulateur dans les sessions). Modèle : live-translate.
- **Horloge et fuseau imposés** dans les parcours (`page.clock`, `timezoneId`) : la CI tourne en UTC. Pour vérifier comme la CI : `TZ=UTC npm test`.
- **Fixtures** (`tests/fixtures/`) : copie figée des données externes, pour les tests seulement, jamais embarquée dans l'appli.

## Commandes types (`package.json`)
```json
"scripts": {
  "check": "node --check …",
  "test:unit": "node --test tests/unit/",
  "test:e2e": "node --test --test-concurrency=4 tests/e2e/",
  "test": "npm run check && npm run test:unit && npm run test:e2e"
}
```
- **Avant chaque push, en local** : `npm run check && npm run test:unit` (~20 s).
- Parcours en local seulement pour un changement d'interface, une capture ou pour reproduire un échec. Sinon la CI s'en charge.

## Mutation
Pour les protections de sécurité et les corrections importantes : casser volontairement le code, lancer le test, **constater qu'il échoue**, remettre. Le noter dans la ligne « Revue de sécurité » ou le journal.

## Captures d'interface
- Playwright à **400 × 860**, `deviceScaleFactor: 2` si l'utilisateur la regarde.
- Retouche visuelle : **avant / après côte à côte** (capturer avant de modifier).
- Envoyer la capture à l'utilisateur.

```js
const { chromium } = require('playwright-core');
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 400, height: 860 }, deviceScaleFactor: 2, timezoneId: 'Europe/Paris' });
await page.goto('http://127.0.0.1:PORT/');
await page.screenshot({ path: 'apres.png' });
await browser.close();
```
