---
name: atdd-workflow
description: Guide any feature or bugfix in this repository using Acceptance Test-Driven Development (ATDD) with Node's native test runner and Playwright.
---

# ATDD workflow for CubeSat 3U Ground Station

Use this skill whenever adding a feature, fixing a parser bug, or modifying UI behavior in this repository.

1. **Clarify acceptance criteria first**: State the expected behavior in measurable terms (valid/invalid frame inputs, alert thresholds, filter state, UI feedback).
2. **Red (write failing acceptance/unit tests first)**:
   - Add pure logic tests in `tests/unit/telemetry.test.js` (`node --test`).
   - Add user-facing scenario tests in `tests/e2e/station.spec.js` (Playwright) for DOM interactions.
   - Run the targeted test and verify it fails for the expected missing behavior before modifying `src/`.
3. **Green (minimal implementation)**:
   - Keep pure parsing, filtering, and pass-window logic in `src/telemetry.js`.
   - Keep DOM rendering and event wiring in `src/app.js` using safe `textContent` updates and accessible form/table markup.
4. **Verify & Refactor**:
   - Run `npm run test:unit:coverage`, `npm run pages:prepare`, and `npm run test:e2e`.
   - Confirm no generated artifacts (`coverage/`, `site/`, `test-results/`) are staged in Git.
