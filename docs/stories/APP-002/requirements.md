# APP-002 — Application shell and navigation

**Status:** Completed
**Module:** Core
**Priority:** P0
**Dependencies:** APP-001

## User story
As a church administrator, I want a consistent application layout so that I can navigate OneBody easily.

## Acceptance criteria
- Desktop layout has OneBody branding, left sidebar, top header and routed main content.
- Sidebar offers Nominations and Settings, with distinct placeholder routes and active navigation indication. Default route leads to Nominations. No future-module navigation.
- At mobile widths the sidebar is replaced by an accessible menu button and dismissible navigation sheet; selecting a destination closes it.
- Keyboard navigation, visible focus, accessible names, skip link and sheet focus restoration work.
- English and Spanish navigation/placeholder strings use APP-001 message resources.
- At 1440, 390 and 320px the layout has no unintended horizontal overflow.
- No API requests, auth simulation or election fixtures are introduced.

## Technical guidance
Use apps/web-next/src/features/admin-shell and the accepted WEB-NEXT-M1 visual references as the baseline for layout and interaction, adapting branding and navigation to OneBody. Reuse compatible UI primitives selectively, not mock context selectors or workspace code. Use React Router and the existing Sheet pattern; keep routing/layout separate from feature logic. Obtain human approval for material visual deviations before implementing them. Target apps/web-app only.

## Out of scope
Authentication, church/term selectors, real settings, election workflows, participant/presentation routes, future modules.

## Validation
Focused tests for default route, active navigation, mobile menu and keyboard behavior; npm run check. Compare desktop/mobile screenshots to approved references and verify the three viewport widths. Report any unexecuted browser checks and deviations.

## Delivery evidence
Merged [PR #45](https://github.com/abrah-am/church-nominations-app/pull/45), main 036cdcf. Product Owner confirmed completion. CI passed on branch and main. PR reports 13 tests, lint/build and Chromium checks at 1440/390/320px, keyboard and Spanish validation; screenshots in this story directory. Screen-reader/user testing not performed; browser checks not independently repeated.
