# Station Sol CubeSat 3U - MVP (Atelier DevOps)

<!-- In a fork, replace milan2505 and cubesat-ground-main with the GitHub Pages owner and repository name. -->
[![Test coverage](https://milan2505.github.io/cubesat-ground-main/badges/coverage.svg)](https://milan2505.github.io/cubesat-ground-main/)

Application web statique (Vanilla JS, ES Modules) simulant l'interface de réception, de décodage et d'archivage de télémétrie de la station sol du projet CubeSat 3U.

Ce dépôt sert de base à un atelier :
- d'intégration et de déploiement continus : GitHub Actions et GitHub Pages,
- de stratégie de tests automatisés : unitaires, fonctionnels, couverture, mutation, fumée
- de développement assisté par agent sous contraintes : Google Antigravity


## Architecture du projet

```text
cubesat-ground-mvp/
├── .agents/
│   └── skills/
│       ├── atdd-workflow/
│       │   └── SKILL.md       # Skill de développement en ATDD
│       └── coverage-badge/
│           └── SKILL.md       # Skill de génération de badge de couverture sans service tiers
├── .github/
│   └── workflows/
│       └── ci-cd.yml          # Pipeline CI/CD (tests, couverture, déploiement Pages, smoke test)
├── scripts/
│   ├── test-coverage.js       # Exécution des tests unitaires avec résumé de couverture JSON
│   ├── prepare-pages.js       # Préparation de site/ et génération de site/badges/coverage.svg
│   └── smoke-test-deployment.js # Test de fumée post-déploiement sur GitHub Pages
├── src/
│   ├── index.html             # Interface opérateur de la station sol
│   ├── styles.css             # Feuille de styles
│   ├── app.js                 # Gestion du DOM, filtrage et journal de télémétrie
│   └── telemetry.js           # Décodage des trames (v1/v2), filtrage et fenêtre de passage
├── tests/
│   ├── unit/
│   │   └── telemetry.test.js  # Tests unitaires natifs Node.js (node --test)
│   └── e2e/
│       └── station.spec.js    # Tests fonctionnels de bout en bout (Playwright)
├── AGENTS.md                  # Consignes du projet et workflow ATDD pour les agents
├── package.json
├── playwright.config.js
└── README.md
```

## Prérequis et démarrage local

* Node.js 22+ et npm

Installation des dépendances et lancement du serveur local :

```bash
npm ci
npm start
```

L'application est accessible sur `http://127.0.0.1:4173`.

## Format des trames de télémétrie

Le parseur (`src/telemetry.js`) prend en charge deux versions du format évolutif défini par le segment spatial :

* **Format `v1` :** `SAT1|BAT:85|TEMP:21|MODE:NOMINAL`
* **Format `v2` :** `V2|SAT1|BAT:64|TEMP:28|SOLAR:1|MODE:PAYLOAD`

Une alerte (`alert: true`) est déclenchée lorsque la batterie est inférieure à `20 %` (`BAT < 20`) ou que la température dépasse `45 °C` (`TEMP > 45`).

## Exécution des tests

| Commande | Rôle | Outil |
| :--- | :--- | :--- |
| `npm run test:unit` | Exécute les tests unitaires sur le parseur et les fenêtres de passage | `node --test` |
| `npm run test:unit:coverage` | Exécute les tests unitaires et mesure la couverture de lignes | `node --experimental-test-coverage` |
| `npm run test:e2e` | Exécute les tests fonctionnels dans un navigateur headless | Playwright |
| `npm test` | Enchaîne les tests unitaires puis les tests fonctionnels | `node --test` + Playwright |

## Couverture des tests

La CI mesure la couverture des tests unitaires avec le rapport intégré au test runner Node.js, fabrique le badge SVG sans service externe et publie le site ainsi que le badge sur GitHub Pages. Le workflow exécute aussi un test de fumée après le déploiement.

Pour lancer la mesure en local : `npm run test:unit:coverage`. Le résumé JSON est écrit dans `coverage/coverage-summary.json` et sert à générer `site/badges/coverage.svg`.

Pour afficher le badge de votre fork, remplacez `labasse` et `cubesatground` dans l'URL de l'image ci-dessus par le propriétaire et le nom de votre dépôt GitHub Pages. La page `Settings / Pages` doit utiliser la source **GitHub Actions**.

## Pipeline CI/CD et environnements

Le workflow `.github/workflows/ci-cd.yml` est déclenché automatiquement à chaque `push` ou `pull_request` vers la branche `main` :

1. **Intégration & Vérification (`test-and-verify`) :**
   * Récupération des sources et installation des dépendances (`npm ci`).
   * Exécution des tests unitaires avec mesure de couverture (`npm run test:unit:coverage`).
   * Préparation du dossier `site/` et génération du badge `site/badges/coverage.svg` (`npm run pages:prepare`).
   * Exécution des tests fonctionnels (`npm run test:e2e`).
   * Envoi de l'artefact `site/` pour GitHub Pages (`actions/upload-pages-artifact`).
   * *Si un test échoue, le job s'arrête et bloque l'étape de déploiement.*
2. **Déploiement continu (`deploy-pages`) :**
   * Exécuté uniquement sur `push` vers `main` après réussite de `test-and-verify`.
   * Publie l'artefact `site/` sur **GitHub Pages**.
3. **Test de fumée post-déploiement (`smoke-test-deployment`) :**
   * Vérifie que l'URL GitHub Pages publiée répond avec le contenu attendu (`CubeSat 3U`, `telemetry-form`) et sert un badge SVG valide (`badges/coverage.svg`).

### Correspondance avec les environnements du cours

| Étape / Contexte | Environnement | Responsable / Déclenchement |
| :--- | :--- | :--- |
| Poste étudiant / espace de travail Antigravity | **Dev** | Développement local et exécution manuelle de `npm test` |
| Runner GitHub Actions (`test-and-verify`) | **Test / Préprod** | Exécution automatique sur `push` et `pull_request` |
| Déploiement GitHub Pages (`deploy-pages`) | **Prod (démo)** | Publication automatique sur `main` après validation CI |

