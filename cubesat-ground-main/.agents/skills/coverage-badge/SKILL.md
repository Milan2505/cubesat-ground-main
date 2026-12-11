---
name: coverage-badge
description: Add or update a test coverage badge generated in CI and published with a GitHub Pages site, without a hosted badge service.
---

# Coverage badge for GitHub Actions and Pages

Use this skill when a repository needs CI coverage reporting and a README badge without a third-party badge service.

- Identify the test runner and use its native coverage output or a compatible coverage tool. Prefer a machine-readable summary for badge generation.
- Generate the SVG during CI from the measured percentage; do not hardcode a coverage value.
- Publish the badge with the existing Pages site artifact and deployment flow. Keep deployment permissions limited to the deployment job when the workflow supports job-level permissions.
- Link the README badge to the published asset and make the owner/repository URL explicit when forks need to customize it.
- Keep generated files out of the default branch unless the repository explicitly asks for committed artifacts.
- Add or update a deployment smoke check only when the deployment URL is available from the workflow and the request includes deployment verification.
- Document the local coverage command, the workflow output path, and the Pages setting needed by the repository.
