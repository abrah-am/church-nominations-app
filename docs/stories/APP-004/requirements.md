# APP-004 — Local authentication and protected routes

**Status:** Ready
**Module:** Core
**Priority:** P0
**Dependencies:** APP-003; existing dev identity API

## User story
As a registered user, I want to sign in and sign out of the local OneBody application so that administrative pages are accessible only after successful authentication.

## Acceptance criteria
- Submit the existing validated login form to GET /api/auth/me with explicit HTTP Basic authorization using UTF-8 encoding, trimmed email and unchanged password. Only a validated successful account response establishes authenticated state.
- Development-only integration: restrict credential transmission to an explicitly configured or fixed loopback HTTP API origin (default http://localhost:8080), with no redirects, no ambient cookies, no production-build credential transmission. Fail closed on invalid configuration. Document local setup and limitations.
- Keep credentials only in private in-memory auth infrastructure for subsequent authenticated requests; expose safe account data and auth actions to UI, not raw credentials. No credentials or account/session state in browser storage, URLs, logs or error messages. Preserve only existing locale preference. Reload requires sign-in.
- Unauthenticated access to shell routes redirects to /login without rendering protected content; successful sign-in returns to a known internal requested route or /nominations. No external redirect. Authenticated access to /login redirects to the default protected route.
- Localized pending, invalid-credentials (401), forbidden (403), unavailable/network and unexpected/malformed-response states. Prevent duplicate submissions; clear password after completed attempts; no fake success or raw server error display.
- Add localized logout in shell; clear account and credentials, invalidate/abort pending requests and prevent stale responses restoring auth. Redirect to login; back navigation cannot reopen protected content. A subsequent authenticated API 401 clears session; 403 is not treated as successful authorization.
- Account response supports id, email and nullable church {id,name}; do not infer administrator role or require church membership for sign-in. Existing shell destinations remain placeholders. Server authorization remains authoritative.
- Preserve language selection, form validation, responsive layout and keyboard accessibility at 1440/390/320 in both languages.

## Technical guidance
Read apps/web-app/src/features/auth/LoginPage.tsx, login-validation.ts, app/routes.tsx, app/App.tsx, app/shell/AppShell.tsx and i18n. Verify apps/api identity/IdentityController.java, AccountResponse.java, IdentityService.java, DatabaseUserDetailsService.java, church/ChurchResponse.java, config/SecurityConfiguration.java and application-dev.properties under the Java package/resources paths. Legacy apps/web/src/api/auth.ts is reference only. Use small typed client, auth provider and route guard; validate response at runtime, avoid unsafe casts. Explicit fetch authorization only to allowed origin, credentials omit, redirect error, no-store; no browser Basic auth navigation. No new dependencies or backend security changes. Production auth is SEC-001; do not deploy or use real accounts/data. Existing tests that assumed public shell access must be adapted to authenticated fixtures without weakening coverage.

## Out of scope
Production identity, JWTs, cookies/session server redesign, registration UI, password reset, remember me, church selection/creation, election APIs, backend changes and deployment.

## Validation
Run npm run check; focused tests for success, 401/403, network/malformed responses, blocked origins/production mode, duplicate submits, direct protected routes, safe return, logout/back/reload, stale response and storage absence. Preserve existing locale and shell coverage. Run existing backend tests (./gradlew test with appropriate JDK/test environment) and local end-to-end against devBootRun and PostgreSQL using disposable test accounts only; no destructive database reset. Verify correct and incorrect credentials, account without church, logout and refresh; document commands and actual results. If backend unavailable, report blocker and do not claim integration acceptance. Verify both locales and widths; independent security review required before acceptance.

## Delivery evidence
Pending implementation, independent review and human acceptance.
