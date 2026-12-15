# APP-001 — Initialize OneBody frontend

**Status:** Completed
**Module:** Core
**Priority:** P0
**Dependencies:** OneBody architecture and lean workflow (merged)

## User story
As a developer, I want a clean, independently runnable frontend so that OneBody features can be delivered incrementally.

## Acceptance criteria
- A new private npm application exists at apps/web-app with React, TypeScript strict mode and Vite, independent of reference apps.
- A minimal page renders OneBody and a localized welcome message; English and Spanish message resources exist and both are covered by a focused test. No language selector required yet.
- Tailwind and the existing shadcn-compatible styling foundation are configured; no election components or mock engine are copied.
- npm scripts dev, lint, test, build and check work; check runs lint, tests and build. Build includes TypeScript checking.
- A committed lockfile, runtime pin, app-local README with setup/check commands and appropriate ignore rules are present.
- A path-scoped GitHub Actions workflow validates web-app with npm ci and npm run check on relevant PRs and main pushes; use minimal read permissions.
- Existing apps, API and prototype remain unchanged.

## Technical guidance
Inspect apps/web-next/package.json, .nvmrc and relevant tooling configs only. Baseline runtime is Node 24.22.2; reuse compatible dependency versions/configuration selectively, verify lockfile and any security overrides rather than copying blindly. Use npm, not a workspace migration. Follow docs/technical/architecture.md and scoped instructions. Keep only necessary folders and dependencies. CI configuration and root README code-map update are allowed in addition to apps/web-app.

## Out of scope
Navigation shell, login, API calls, election logic, mock data, future modules, deployment, backend changes.

## Validation
From apps/web-app run npm ci and npm run check; verify dev page and both locale resources. Review CI paths and permissions; report actual CI status separately from local checks. Do not claim browser or CI checks unless executed.

## Delivery evidence
Merged [PR #44](https://github.com/abrah-am/church-nominations-app/pull/44), main f319f1b. CI passed; PR reports 4 tests and local build/lint passed. Reviewed source; browser checks not independently repeated. Product Owner proceeded to APP-002.
