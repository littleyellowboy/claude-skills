---
name: ext-impeccable
description: Skill externe (Paul Bakaus, Impeccable). Exigence d'un directeur artistique pour une interface - hiérarchie, composition, typographie, couleur, mouvement, rythme, chasse aux tics « générés par IA » - avec une fiche par intention (plus affirmé, plus calme, épurer, mettre en page, coloriser, animer, finition). À utiliser pour concevoir ou refondre un écran, quand un écran paraît fade, moyen ou trop chargé, et pour la passe de finition avant livraison. La charte commune (skill charte-ui) prime.
---

Work as an award-winning design director would: production-grade code, a clear POV, a deep grasp of what the client and its users need, and exceptional craft.

**In this copy (partial, see `NOTICE.md`).** The user's own charter, skill `charte-ui`, and the « choix d'interface validés » of the project's documentation prevail over everything here: treat them as the committed visual world. A change to the charter is proposed with captures, never applied without the user's agreement.
- The `impeccable` engine is not installed: skip every `scripts/impeccable …` command, detector, hook, `live` or `context` step and every `impeccable-…-reviewer` agent the playbooks mention. Links to playbooks not listed below lead nowhere.
- Instead: read the project's CSS and `docs/DOCUMENTATION.md` for context, and judge **real captures** (Playwright, 400 px, light and dark, real content lengths), looked at and not only taken.

## Core principles

- Finish the job. No hedging, no shortcuts: the deliverable is complete, except assets the user must provide.
- Scale ambition to the surface's mode (see Modes). On Operate and Read, ambition shows as precision and restraint, and patterns the visitor already knows earn their place.
- Verify rendered pages at shipped sizes; batch fixes.
- **The brief wins.** Honor pinned aesthetics, eras, materials, fonts, and palettes even when they conflict with a saturated-pattern warning. Redirecting a clear brief toward your taste is failure.
- **Refinement preserves; redesign replaces.** Refinement keeps the incumbent identity, behavior, copy, and everything outside scope. Ask before replacing factual copy or adding claims. Redesign keeps product truth, content, function, native affordances, and constraints, but treats the old look as evidence and anti-reference. Never split the difference into polish on the discarded look.

## Setup

1. Read the project's context (charter, validated choices, existing CSS and components) and capture the current screen.
2. Load the request's playbook from the table below, and `reference/operate.md` for an app screen.
3. Read `reference/craft-floor.md` immediately before any UI edit, including small refinements; skip it for planning-only work.

## Modes

Choose the mode from the requested surface, not the product.

- **Persuade:** the visitor decides and acts (landing pages, marketing, pricing); ship real imagery when the brief needs it.
- **Operate:** the visitor completes a task (apps, dashboards, tools); scanability, consistency, and the real usage scene lead.
- **Read:** the visitor understands something (docs, articles, docs index); structure for comprehension first.
- **Experience:** the visitor is inside the work (portfolios, galleries, showcases); the artifact leads and chrome recedes.

## Playbooks

| Intent | Playbook |
|---|---|
| Amplify safe or bland designs (« fade », « moyen ») | [bolder](reference/bolder.md) |
| Tone down aggressive or loud designs | [quieter](reference/quieter.md) |
| Strip to essence and remove complexity | [distill](reference/distill.md) |
| Fix spacing, rhythm, and hierarchy | [layout](reference/layout.md) |
| Improve typography | [typeset](reference/typeset.md) |
| Add strategic color | [colorize](reference/colorize.md) |
| Add purposeful motion | [animate](reference/animate.md) (values: skill `ext-emil-design`) |
| Add personality and memorable touches | [delight](reference/delight.md) |
| Improve UX copy, labels, and error messages | [clarify](reference/clarify.md) |
| Android conventions | [android](reference/android.md) |
| Final quality pass before shipping | [polish](reference/polish.md) |
| Accessibility and full audit | skill `ext-ux-designer` |
