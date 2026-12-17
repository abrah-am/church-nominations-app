# APP-003 — Login page

**Status:** Completed
**Module:** Core
**Priority:** P0
**Dependencies:** APP-002.1

## User story
As a church administrator, I want a clear, accessible sign-in page in my preferred language so that I can prepare to access OneBody.

## Acceptance criteria
- A dedicated /login route outside AppShell renders a centered, responsive OneBody sign-in card with no administration sidebar.
- Form includes labeled email and masked password fields and a Sign in button; appropriate email and current-password autocomplete, password manager and paste support.
- Required fields and email format are validated on submission with localized, accessible inline errors and focus on the first invalid field. Do not impose registration password rules on sign-in.
- Valid submission prevents default navigation and displays a localized status explaining authentication is not connected yet; no fake success, credentials transmission, logging, persistence or session creation.
- Reuse the language selector; switching updates all copy and validation messages without losing form input or changing route.
- Existing default route, Nominations and Settings remain unchanged until APP-004. No claim that routes are protected.
- Keyboard navigation, visible focus and no horizontal overflow at 1440, 390 and 320px in both languages.

## Technical guidance
Use apps/web-app/src/app/routes.tsx, paths.ts, existing LocaleProvider/useMessages, LanguageSelector, Button and theme tokens. Place login in a small core/auth feature; move shared selector out of shell only if needed, preserving behavior. Use a simple card consistent with current visual foundation; material visual deviations require owner approval. Legacy apps/web/src/features/auth/AccessGate.tsx is a reference for field semantics only, not registration or auth logic. Keep credentials ephemeral in the form; do not put them in URL, storage, logs or global context. No new dependencies.

## Out of scope
API integration, real or simulated authentication, protected routes, registration, password reset, remember me, church selection, backend changes and production identity. Do not add nonfunctional registration/reset links.

## Validation
Focused tests for /login outside shell, required and invalid email errors, valid submission status without navigation or network, language switching preserving inputs and translating errors, and existing routes. Run npm run check; verify both languages at all three widths and keyboard behavior. Report screenshots, actual results and unexecuted checks. Use dummy credentials only.

## Delivery evidence
Merged [PR #49](https://github.com/abrah-am/church-nominations-app/pull/49), main 3a54ee3. Owner confirmed merge and requested next story. CI passed on branch and main; PR reports 50 tests, lint/build and browser validation at 1440/390/320 in both locales. Reviewed login and route source; browser checks not independently repeated.
