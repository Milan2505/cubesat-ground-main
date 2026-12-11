# Project guidance

## Project shape

- This is a static Vanilla JavaScript application using ES modules.
- Telemetry parsing and pass-window logic live in `src/telemetry.js`; DOM behavior lives in `src/app.js`.
- Unit tests use Node's built-in test runner. Browser end-to-end tests use Playwright.
- GitHub Actions validates changes, prepares a Pages site with a coverage badge, deploys it, then smoke-tests the deployed page.

## ATDD workflow

- Start behavior changes by adding or updating a test that describes the expected behavior.
- Run the focused unit test and observe it fail for the intended reason before changing implementation.
- Make the smallest implementation change that satisfies the test, then run unit tests and relevant end-to-end tests.
- Keep invalid telemetry out of the archive; required measurement fields are `BAT` and `TEMP`.

## Project conventions

- Keep browser code dependency-light and compatible with the supported Node.js 24 CI runtime.
- Render dynamic telemetry values with DOM text APIs (`textContent`) rather than `innerHTML`.
- Use `npm run test:unit`, `npm run test:unit:coverage`, and `npm run test:e2e` for their respective checks.
- Coverage measurement is implemented by `scripts/test-coverage.js`; keep its JSON summary aligned with the Node.js test runner report.
- Do not commit generated `site/` output. GitHub Pages receives it as a workflow artifact.
- Avoid changing external GitHub settings or pushing commits unless the user explicitly asks for those account-level actions.
