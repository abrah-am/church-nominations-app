# Architecture (Draft)

**Status:** Proposed architecture approved (2026-10-16); local application foundation implemented. Remaining policy details are listed below.
**Last updated:** 2026-10-16

## OneBody platform direction (approved 2026-11-30)

The Product Owner selected a clean production-target frontend in `apps/web-app` (Option A). This supersedes the earlier incremental replacement target in `apps/web-next` and its mock completion roadmap for new development. Historical decisions and acceptance evidence below remain intact; they do not authorize new work on the reference apps.

- Preserve `apps/web`, `apps/web-next`, `docs/prototype-v2` and the existing `apps/api`. Reuse validated tooling, UI primitives, domain logic and tests selectively after checking compatibility; do not copy the mock election engine.
- One React/TypeScript/Vite frontend, one Spring Boot modular-monolith API, one PostgreSQL database. Retain the existing npm-app convention; use the verified runtime and dependency baseline when scaffolding.
- Frontend boundaries: `src/app` (routes, layouts, providers), `src/core` (identity, church context, API access), `src/components/ui`, `src/modules/nominations`, and `src/i18n`. Create directories only when needed. Board and Groups are future modules, not scaffolding requirements.
- Backend: reuse existing domain services and migrations. Verify API contracts before integration; map DTOs explicitly. Do not rename Java packages, rewrite the backend, or introduce microservices as part of this decision.
- Shared identity, church context and authorization are platform capabilities; module permissions are enforced server-side. No cross-tenant access, individual ballot disclosure or real API fallback to fixtures. Preserve scoped participant capabilities and separate presentation projections.
- English/Spanish and responsive accessibility from the first UI story. Local dev authentication is not production-ready; production identity, transport, authorization and privacy validation are pilot release gates.
- Prototype V2 is the UX/workflow reference, not an API contract. Existing election policy conflicts must be resolved against approved product decisions before coding; no new election rules are approved here.
- Deliver small vertical slices after minimal application foundation. Defer billing, conference administration, future modules and speculative shared abstractions.

See [product vision](../product/vision.md) and [backlog](../product/backlog.md). This is a documentation decision only; application scaffolding and workflow changes require subsequent PRs.

## Context and constraints

- Two-tier web application: React + TypeScript frontend and REST API backend.
- Confirmed backend: Java/Spring Boot.
- Confirmed database: PostgreSQL.
- Each church is a separate tenant.
- MVP voters are anonymous guest users who access ballots through a received voting link; they do not create accounts or sign in.
- The two application roles are `admin` and `guest`; guests have no account. The local POC uses email/password admin accounts, BCrypt hashes, and HTTP Basic authentication in the loopback-only `dev` profile. One admin account owns one church, and each church has one admin.
- Automated password recovery is not implemented because the POC has no mail service; production identity and transport hardening remain release work.
- Named participation status is needed, while ballot choices must remain confidential from church administrators and other users.
- Authenticated administrators can view live aggregate results during voting. The Audience Presentation control determines whether aggregate totals are visible to participants and the room; closing ends voting without a separate results-release step.
- Product Owner decisions (2026-10-23, updated 2026-11-04): one stable, unexpired, revocable participant bearer link resolves only the current phase of its own election session. It is distinct from the separately authenticated, admin-opened read-only presentation view. The admin sees live aggregate totals; the Audience Presentation control governs whether candidate names and aggregate totals are shared with both viewer surfaces. Hiding or reopening clears the current viewer snapshot. Historical reports are not accessible through the participant link.
- Historical election rounds and administrative decisions must be reviewable.
- Voter access must work well on mobile.
- Requirements are still in discovery; this is a modular monolith recommendation, not an implementation commitment.

## Recommended stack

| Layer | Recommendation | Rationale and tradeoff |
| --- | --- | --- |
| Frontend | React + TypeScript, Vite | Directly matches the requested UI stack; Vite keeps local development/building simple. It requires a separate API contract and deployment artifact. |
| Backend | Java + Spring Boot | Matches the Product Owner's preference; Spring Security, transactions, validation, and mature persistence support fit the authorization- and integrity-sensitive workflow. It does mean maintaining Java and TypeScript across the two tiers. |
| API | Versioned REST (`/api/v1`) described with OpenAPI | Familiar integration boundary, explicit authorization and response contracts, and generated TypeScript client types. Avoids coupling the browser to backend internals. |
| Database | PostgreSQL | Confirmed by the Product Owner. It supports the transactions and constraints needed for elections, rounds, candidates, eligibility, audit events, and tallies. Row-level security may be considered as defense in depth, but never replaces application authorization. |
| Persistence | Spring Data JPA/Hibernate with reviewed Flyway migrations; use transactions and database constraints for ballot submission | Conventional Spring persistence and schema evolution. Keep ballot submission's uniqueness and transactional guarantees explicit, with reviewed SQL where ORM abstractions obscure the required behavior. |
| Monorepo | `pnpm` workspaces, initially without an orchestration layer | Keeps frontend and API together while keeping install/build workflow straightforward. Add a task orchestrator only when execution time or CI needs justify it. |

### Backend alternatives considered

- **Spring Boot (Java, preferred):** Strong security, transaction, validation, and long-term ecosystem support; selected to match the Product Owner's stated preference. It is more operational/tooling surface than a TypeScript-only stack, but appropriate if Java is the desired backend standard.
- **NestJS (Node.js/TypeScript):** Would share a language with the frontend and has useful modular and validation conventions, but is not the preferred backend in light of the Product Owner's choice.
- **FastAPI (Python):** Strong option if the team is Python-first; fast API development and Pydantic validation. It introduces another language, and TypeScript clients/contracts must be generated or maintained from OpenAPI.

## Application shape

### Historical incremental frontend replacement (approved 2026-11-09; superseded for new development)

The Product Owner approved a separate React/TypeScript/Vite/Tailwind/shadcn
frontend in `apps/web-next`. Existing `apps/web`, `apps/api` and the approved
`docs/prototype-v2` reference remain preserved. Only M0 foundation work is
currently authorized; Admin shell implementation requires review of visual
options and separate M1 authorization.

Use feature modules, pure domain derivations, and a typed application data port.
Mock and future HTTP adapters implement the same application-facing port;
existing server DTOs require explicit mapping, not assumed schema compatibility.
Election rules belong in domain, not repeated in adapters or components.
Future Position Workspace composition separates nomination, voting, results,
decisions and history as complexity grows.

No backend rewrite, workspace-package migration or additional state-management
library is implied. M0 follows the repository's existing independent npm-app
pattern rather than introducing the older proposed pnpm-workspace layout below.
Prototype/product conflicts and backend integration dependencies are tracked
separately in [WEB-NEXT-M0](../stories/WEB-NEXT-M0/dependencies.md); dependent
behavior must not be inferred from fixtures.

Use a **modular monolith**: one deployable API with explicit domain modules, one web frontend, and one PostgreSQL database. There is no current requirement that justifies microservices or asynchronous infrastructure. Modules should communicate through application services and domain-level contracts rather than reaching into one another's persistence details.

Suggested API modules:

- `identity`: local POC admin registration, password hashing, HTTP Basic authentication, and account lifecycle; production identity/recovery policy remains open. Guest voters use scoped voting-link capabilities instead of accounts. Reports are authorized to `admin` or `guest` according to the report policy still to be specified.
- `churches`: tenant identity and one-admin/one-church assignment for the POC. Election services derive church scope from the authenticated account; no client-supplied church ID is trusted.
- `elections`: department-level election cycle and its ordered positions/opening counts.
- `nominations`: position-scoped nomination links, submissions, consolidation/duplicate resolution, and promotion into a round roster.
- `participants`: eligible voter roster and participation status, separate from ballot contents.
- `candidates`: proposed names, normalization, and round candidate snapshots.
- `rounds`: per-position open/close/reveal transitions, administrator-configured selection counts and rosters, majority information, tie-break rounds, and candidate advancement/removal.
- `ballots`: eligibility validation, one-submission enforcement, exact selection-count validation, and confidential selections.
- `reports`: aggregate views and historical records, authorized to `admin` and/or `guest` according to the report policy still to be specified.
- `audit`: append-only administrative event history, with explicit exclusions for ballot selections and identity links.

The frontend should have distinct administration/configuration, nomination intake, voting, and results/report views. The administrator starts at the department election, selects a position to work on, and completes that position's nomination and voting workflow before moving to the next. The completed election view should visually present all positions and each position's nomination consolidation, rounds, results, candidate progression, and elected people. API authorization remains authoritative; hiding a control in the UI is not a security boundary.

## Proposed monorepo structure

```text
docs/
  product/
    requirements.md
    backlog.md
  technical/
    architecture.md
apps/
  web/                         # React + TypeScript; admin, voter, and report views
  api/                         # Spring Boot REST API and domain modules
    src/main/java/              # Java application and domain modules
    src/main/resources/db/migration/ # Flyway database migrations
packages/
  api-client/                  # Generated TypeScript client from the API OpenAPI schema
tests/
  e2e/                         # Critical cross-tier election flows
```

Keep unit and module-level integration tests close to their owning app unless the approved test tooling calls for a central test directory. Do not add a shared domain package until real duplication exists; use the OpenAPI contract as the frontend/backend boundary.

## Core data boundaries (provisional)

Tenant-owned records should carry a `church_id` (or be reachable only through a tenant-owned parent), and every API query must scope access by the authenticated church membership. Add database constraints that prevent cross-tenant references. If PostgreSQL is selected, consider row-level security as defense in depth after the threat model and connection-pooling approach are defined; with either database, application-level authorization remains mandatory.

Likely entities: `Church`, `User`, `ChurchMembership`, `ElectionCycle`, `PositionElection`, `NominationLink`, `NominationSubmission`, `Nominee`, `ElectionParticipant`, `Round`, `RoundCandidate`, `Ballot`, `BallotSelection`, `RoundResult`, `ElectedCandidate`, and `AuditEvent`. An election cycle belongs to a department and contains ordered positions; each `PositionElection` records its opening count and owns its nomination submissions, rounds, and elected outcomes. Multiple identical openings are handled within one position election; different positions have separate nomination and round histories. The opening count is a hard cap. If more candidates reach majority than openings remain in a multi-selection poll, retain those qualified candidates for one-choice runoff rounds and eliminate other candidates; if nobody has majority in a runoff, eliminate the lowest-vote candidate and repeat with fresh tallies until the remaining openings are filled. The authorized administrator chooses the nomination limit, confirms duplicate consolidation, promotes nominees into the first round, sets each round's selection count, and chooses subsequent rosters; the system does not prescribe a fixed count or sequence. Names and exact relationships are not approved schema.

The participant link does not expire and is scoped to one election session. It is a bearer capability, revocable by an authorized administrator, and resolves only the server-authorized current nomination/voting phase or viewer snapshot for that session. During an active poll it presents the voter ballot without totals by default. The admin sees live aggregate totals. When the Audience Presentation control is on, both participant and presentation viewers receive only candidate names and aggregate totals; when off, viewer projections are neutral. On close, ballot access ends and final totals are immediately available to the admin without a separate reveal action. Hiding or reopening clears current viewer totals. The link must never resolve another session, historical reports, admin data, or presentation controls. No active phase, ended, expired, revoked, and unauthorized states use a generic unavailable response. Guests do not sign in, and the application does not verify real-world identity. A browser profile may submit one ballot per poll and edit/replace it while that poll is active; a successive round is a new poll and may accept that profile's ballot. This remains a profile-level safeguard, not a one-vote-per-person guarantee. Use an opaque, unguessable profile credential and restrict access; credential storage/recovery and retention remain undecided under PD-004. Do not include credentials or ballot payloads in logs/telemetry.

The presentation view is a separate read-only surface opened through an authenticated admin action, optionally in a new tab. The Audience Presentation setting governs voting-result visibility on both presentation and participant viewer surfaces. When enabled it presents the current aggregate snapshot (candidate names and totals), never participation status, voter identity, individual ballots, recommendations, candidate decisions, or history in voting results. For nominations, the separately approved E6.9 change log may be displayed when published. Hiding/context changes clear displayed content; reopening invalidates viewer results as current content. Historical report access remains governed by the unresolved E6.4/E8.2 policy.

Poll setup (roster/candidates) is editable before voting begins and locked while the poll is active. Candidate withdrawal is allowed before start or after the poll has ended, but not during active voting. On poll completion/closure, the admin records exactly one outcome per candidate: Elect, Advance, or Remove. Saving decisions creates a fresh draft from candidates marked Advance, with zero votes. The approved two-candidate cutoff may be overridden by an admin, who may also reopen the poll.

Nomination links should be scoped to one position and stored separately from voting links and ballots. Their access, expiration, submission limits, and editing policy remain product decisions. Duplicate detection may offer suggestions, but a person must confirm merges so distinct people are not silently collapsed.

**Confidentiality constraint:** The ballot payload and stored ballot-choice record must not include a guest's name or account identity. An opaque browser-profile token is needed to enforce one ballot per poll on that profile and allow edits; it may be associated with that ballot internally but must not identify a person or be visible to church users. Aggregate totals may be shown to the admin live and to viewers only while Audience Presentation is enabled; never expose ballot choices or voter identities. Audit records should record administrative decisions, not voter selections. The Product Owner accepts guest voting without accounts; this does not promise anonymity from system operators or against metadata correlation.

This logical separation provides application-level confidentiality from ordinary church users/admins; it does **not** by itself guarantee unlinkability from privileged database/infrastructure operators. Request timestamps, IP/access logs, transaction timing, backups, or correlated records can reveal relationships. Minimize and redact logs, avoid ballot payloads in telemetry, restrict operational access, and set retention for logs. If operator-proof anonymity is required, evaluate blind credentials or a separately controlled ballot box/tally service before approving the data flow; that is a material increase in complexity and needs specialist security review.

## Security and integrity principles

- Authenticate admins and derive their church membership from trusted server-side identity, never from a client-supplied `church_id` alone. Guest voting links must be unguessable, scoped, validated server-side, and treated as bearer credentials.
- Authorize every election, participant, candidate, ballot, and report read/write against tenant and role.
- Treat opening, closing, revealing, and round candidate changes as explicit state transitions with server-side validation and immutable audit entries.
- Use a database transaction and unique constraint/idempotency strategy to guarantee at most one ballot per device-profile token per poll, while allowing the same token to update/replace its ballot during the active poll. Treat this as a device/profile limit, not proof of one vote per person. Keep the token-to-ballot association unlinkable from church user identities and evaluate metadata correlation.
- Require exactly the round's configured number of distinct selections; reject incomplete ballots before submission.
- Count each accepted ballot once toward the denominator; in a multi-selection poll, each candidate selected on that ballot receives one support count. Present strict-majority results as guidance only; authorized admins decide election outcomes and candidate advancement.
- For a two-candidate, one-selection round with an even-sized voter group `N`, automatically close after `N - 1` ballots have been submitted. The admin may override this cutoff and reopen the poll. Fix the group size before voting and implement the cutoff atomically to avoid accepting an unintended ballot past closure.
- Allow admin roster/poll edits only before activation; lock configuration during active voting. Permit withdrawal only before activation or after closure.
- Start tie-break and subsequent rounds with fresh tallies; do not carry prior-round candidate scores forward.
- Aggregate endpoints may return live totals only to authorized admins. Viewer endpoints return aggregate totals only while presentation is enabled. Never return individual ballot choices, voter identities, or participation-to-choice mappings; clear cached viewer snapshots when presentation is hidden or the poll is reopened.
- Do not log ballot selections, full ballot request bodies, or credentials. Review access logs for metadata that could correlate voter identity and ballot submission.
- Use TLS in transit, managed secrets, least-privilege database accounts, encrypted backups, and documented restore procedures when hosting is selected.
- Define operational access, retention, incident response, and deletion/correction policy before production data is collected.

## Testing approach

- Unit tests for election-cycle/position state transitions, nomination consolidation, candidate selection validation, and majority/runoff calculations.
- API integration tests for tenant isolation, role authorization, duplicate ballot rejection, ballot/participation separation, hidden results, and reveal behavior using the selected database engine (preferably through disposable real-engine test infrastructure).
- Frontend tests for critical form states and mobile voting interaction.
- A small end-to-end suite for department and position setup, nomination link submission and consolidation, ballot submission, close/reveal, and visual historical election review.
- Security-focused tests must attempt cross-tenant identifier substitution and ensure no ballot-choice endpoint can reveal voter identity or open-round totals.

## Deployment outline (not yet selected)

Deploy the static web frontend and API separately, with the selected relational database as a managed service where available. Hosting provider, region, environment strategy, backup retention, monitoring, and budget are open. Do not commit infrastructure or deployment configuration until those constraints are supplied.

## Remaining decisions before production or dependent workflow implementation

1. Select production identity/transport protections and define automated password recovery; the POC uses local email/password auth and the one-admin/one-church rule.
2. Define the device-profile identifier used to prevent repeat submissions, its storage/recovery behavior, and the consequences of cleared browser storage or switching devices.
3. Define the participant group size before poll activation and how late arrivals/departures affect the even-group cutoff.
4. Define report audiences within the two roles, report fields, export needs, and retention duration; the report category was approved, but these specifics were not stated.
5. Define nomination-link access/edit rules and operational requirements (hosting, availability, backup/recovery, accessibility, languages, privacy/compliance).

The opaque per-poll credential-to-ballot association remains usable while that poll may be reopened/current and is invalidated when a later round supersedes it or the session ends. Credential storage/recovery, cleared-storage behavior, and operational retention remain undecided under PD-004.