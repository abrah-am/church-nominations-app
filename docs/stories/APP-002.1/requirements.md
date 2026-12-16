# APP-002.1 — Application language selector

**Status:** Completed
**Module:** Core
**Priority:** P0
**Dependencies:** APP-002

## User story
As a OneBody user, I want to switch between English and Spanish to use and validate the application in my preferred language.

## Acceptance criteria
- Accessible dropdown in the header on desktop and mobile, with English and Español as fixed option names and current selection indicated.
- Switching immediately updates navigation, page headings, placeholders and accessibility labels without reload or route change.
- Persist only the selected locale in localStorage; restore valid en/es values on refresh. Missing, invalid or inaccessible storage falls back to browser language using resolveLocale, then English.
- Synchronize document.documentElement.lang with the active locale, including initial render.
- Keyboard operation and visible focus; no unintended horizontal overflow at 1440, 390 and 320px in either language.

## Technical guidance
Extend existing src/i18n/LocaleProvider.tsx, locale-context.ts and messages.ts; keep one source of truth and preserve useMessages consumers. Review App.tsx, main.tsx and app/shell/AppShell.tsx for initialization and header placement. Keep the router mounted during language changes. Prefer a native select styled with existing tokens; no new dependencies. Preserve existing translations unless the owner approves changes. Keep locale state independent of auth and modules. Handle storage read/write exceptions gracefully.

## Out of scope
Backend preferences, new languages, translation services, auth, election workflows and unrelated shell redesign.

## Validation
Focused tests for both directions of switching, route preservation, persistence/restoration, invalid or unavailable storage, browser fallback and document lang. Preserve existing shell tests. Run npm run check; verify keyboard and both languages at all three viewport widths. Report actual results and screenshots or unexecuted checks.

## Delivery evidence
Merged [PR #47](https://github.com/abrah-am/church-nominations-app/pull/47), main d7fe8ac. CI passed on branch and main; PR reports 22 tests, lint/build and both locales at 1440/390/320px. Owner proceeded to APP-003. Native select arrow-key commit and screen-reader testing remain unverified; browser checks not independently repeated.
