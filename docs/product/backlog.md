# Product Backlog

**Purpose:** Status dashboard and index. Story acceptance criteria and scope live in the linked requirements files; unresolved product-wide questions are in [product-decisions.md](product-decisions.md). Local POC implementation is not formal story acceptance or production readiness.

**POC baseline evidence (backlog snapshot 2026-10-16):** The local application foundation was reported implemented; API tests 2/2 and frontend tests 4/4 passed, frontend production build and API boot JAR succeeded, and a browser check showed `API connected`. The frontend lint note was one existing non-null assertion warning in `apps/web/src/main.tsx`. These are historical baseline results, not current full-suite or story-acceptance claims. The local POC workflow includes onboarding, annual boards/attendance, election setup, nominations/consolidation, private rounds/ballots, cutoff/reopen, reveal, and candidate decisions.

## Current OneBody delivery roadmap (2026-11-30)

New implementation targets `apps/web-app`, reusing verified API capabilities in `apps/api`. See [vision](vision.md), [architecture](../technical/architecture.md) and [lean workflow](../development-workflow.md). Prior frontend and POC stories below are historical reference/evidence, not an active implementation queue. Preserve their IDs, statuses and links; map relevant requirements to new stories during refinement, without assuming prior acceptance transfers to the new app.

| Milestone | Exit outcome |
| --- | --- |
| OB-M0 — Preparation | Product/architecture, lean workflow and initial backlog merged |
| OB-M1 — Application foundation | Clean frontend, navigation, local authentication, protected routes, church context and Nominations entry |
| OB-M2 — Nominations setup | Real election/term/position and committee setup with verified contracts |
| OB-M3 — Nomination process | Scoped participant access, submissions and consolidation preserving originals |
| OB-M4 — Voting and decisions | Configurable polls, confidential ballots, aggregate results, explicit administrator decisions and candidate responses |
| OB-M5 — History and presentation | Immutable poll/decision history, replacement/finalization workflows and controlled read-only presentation |
| OB-M6 — Pilot readiness | Production identity/transport, tenant authorization, privacy/integrity review, deployment and end-to-end pilot validation |

### Active implementation queue

APP-001 through APP-003 are completed; APP-004 is refined and next. Ready means requirements are prepared for review, not authorization to implement. Refine subsequent stories progressively; verify existing API contracts and approved product decisions before coding. Sizes are qualitative estimates.

| ID | Story | Priority | Size | Status | Dependencies |
| --- | --- | --- | --- | --- | --- |
| APP-001 | [Initialize OneBody frontend](../stories/APP-001/requirements.md) | P0 | Small | Completed (PR #44) | OB-M0 |
| APP-002 | [Application shell and navigation](../stories/APP-002/requirements.md) | P0 | Small | Completed (PR #45) | APP-001 |
| APP-002.1 | [Application language selector](../stories/APP-002.1/requirements.md) | P0 | Small | Completed (PR #47) | APP-002 |
| APP-003 | [Login page](../stories/APP-003/requirements.md) | P0 | Small | Completed (PR #49) | APP-002.1 |
| APP-004 | [Local authentication and protected routes](../stories/APP-004/requirements.md) | P0 | Medium | Ready | APP-003; verified identity API |
| APP-005 | Church selection and context | P0 | Medium | Backlog | APP-004; verified church API and membership constraints |
| APP-006 | Nominations module landing page | P0 | Small | Backlog | APP-005 |
| NOM-001 | Display elections | P1 | Small | Backlog | APP-006; verified election API |
| NOM-002 | Create an election | P1 | Medium | Backlog | NOM-001 |
| NOM-003 | Display election positions | P1 | Small | Backlog | NOM-001 |
| NOM-004 | Configure election positions | P1 | Medium | Backlog | NOM-003 |
| SEC-001 | Production identity and secure session/transport | P0 release gate | TBD | Backlog | APP-004; security design |
| SEC-002 | Tenant, participant, presentation and ballot privacy/integrity verification | P0 release gate | TBD | Relevant workflows; independent review |
| PILOT-001 | Deployment and end-to-end pilot readiness | P0 release gate | TBD | Backlog | OB-M1–M5; SEC-001/002 |

Security requirements apply from the first affected story, not only at release. Local dev authentication is not production authentication; no real church data or public pilot until release gates pass. APP-005 must not assume multi-church membership support. Later milestones are outcomes, not approved detailed business rules; resolve conflicts with product owner. Board, Groups, billing and conference portals remain out of scope.

## Historical frontend stories

| ID | Epic | Story | Priority | Workflow status | Dependencies | Requirements |
| --- | --- | --- | --- | --- | --- | --- |
| WEB-NEXT-M3 | New Frontend | Three-experience visual foundation | Product Owner accepted | Accepted 2026-11-10; implementation/evidence commit `30929ce`, unmerged and undeployed. Presentation keyboard/focus browser validation remains partial. | Accepted M2; shared read-only mock context; Prototype V2 | [requirements](../stories/WEB-NEXT-M3/requirements.md) · [plan](../stories/WEB-NEXT-M3/implementation-plan.md) · [UX](../stories/WEB-NEXT-M3/ux-design.md) · [QA](../stories/WEB-NEXT-M3/qa-report.md) · [review](../stories/WEB-NEXT-M3/review.md) · [UX validation](../stories/WEB-NEXT-M3/ux-validation.md) · [handoff](../stories/WEB-NEXT-M3/handoff.md) |
| WEB-NEXT-M2 | New Frontend | Read-only Position Workspace core | Product Owner accepted | T003-T008 complete; implementation/evidence commit `7a4cd7b`; PR #38 clean and unmerged; no merge/deployment authorization | Accepted M1; mock read models; separate API/session integration. Product-policy conflicts C1-C4 resolved 2026-11-10; ballots-cast-only metric approved, public API projection remains M6 work. | [requirements](../stories/WEB-NEXT-M2/requirements.md) · [plan](../stories/WEB-NEXT-M2/implementation-plan.md) · [UX references](../stories/WEB-NEXT-M2/visual-references/index.html) · [QA](../stories/WEB-NEXT-M2/qa-report.md) · [review](../stories/WEB-NEXT-M2/review.md) · [UX validation](../stories/WEB-NEXT-M2/ux-validation.md) · [handoff](../stories/WEB-NEXT-M2/handoff.md) |
| WEB-NEXT-M1 | New Frontend | Approved Admin shell, application navigation and viewing-context header only | Product Owner accepted | Accepted 2026-11-09; UX confirms final screenshots match; delivered on main via PR #37 | WEB-NEXT-M0; approved refined shell; no M2 content | [requirements](../stories/WEB-NEXT-M1/requirements.md) · [implementation plan](../stories/WEB-NEXT-M1/implementation-plan.md) · [handoff](../stories/WEB-NEXT-M1/handoff.md) · [screenshots](../stories/WEB-NEXT-M1/screenshot-comparison.html) |
| WEB-NEXT-M0 | New Frontend | Isolated React/TypeScript/Tailwind/shadcn foundation; no Admin shell | Delivered; standalone acceptance not recorded | Implemented and validated; delivered on main via PR #37 (`3f788fd`); do not infer separate M0 acceptance | Approved Prototype V2; separate API dependencies; M1 visual approval gate | [requirements](../stories/WEB-NEXT-M0/requirements.md) · [implementation plan](../stories/WEB-NEXT-M0/implementation-plan.md) · [handoff](../stories/WEB-NEXT-M0/handoff.md) · [visual options](../stories/WEB-NEXT-M0/ux-directions.md) |

## Historical Frontend Completion Roadmap (approved 2026-11-10; superseded 2026-11-30)

Keep all implementation in `apps/web-next`. Reuse the accepted shadcn design system, Admin shell, workspace/domain types, and replaceable mock services. Keep mock state local and explicit; preserve poll history, decision/response events, and the distinction between viewed context and active participant session. No backend integration, legacy app changes, Prototype V2 changes, merge, or deployment is included.

| Milestone | Minimum scope and exit checks | Focused delivery / approval |
| --- | --- | --- |
| **M3 — Three-experience visual foundation** | Complete navigable surfaces with realistic mock data: preserve the existing read-only Admin workspace; add Voter nomination, ballot, confirmation/waiting/closed preview states; add Presentation active-poll status and hidden/visible aggregate-result views. Reuse Prototype V2 and shadcn; navigation/view states only, no submissions or mutations. Check keyboard basics and 1440/390/320 layouts. | **Accepted 2026-11-10**; implementation/evidence commit `30929ce`, not merged or deployed. Presentation keyboard/focus browser check remains partial. [requirements](../stories/WEB-NEXT-M3/requirements.md) · [plan](../stories/WEB-NEXT-M3/implementation-plan.md) · [UX](../stories/WEB-NEXT-M3/ux-design.md) |
| **M4 — Essential mock interactions** | **Product Owner accepted 2026-11-11.** Across all three experiences: Admin nomination review/consolidation and first voting poll setup/open/close; Voter final one-time nominations with own-name review, configured exact ballot-choice validation, confirmation, and approved open-poll ballot replacement; Presentation independent aggregate-results and ballots-cast controls. One typed in-memory mock service shares state across routes and resets on refresh; no backend integration. Nomination publish/hide/republish and immutable submission history verified. | Implementation/tests/acceptance evidence: `b43bc71` on `feat/web-next-m0-foundation`; see [handoff](../stories/WEB-NEXT-M4/handoff.md) for validation and the known Playwright locator limitation. No merge/deployment. [requirements](../stories/WEB-NEXT-M4/requirements.md) · [plan](../stories/WEB-NEXT-M4/implementation-plan.md) |
| **M5 — Progressive Admin completion** | **M5a implementation complete; Product Owner acceptance pending.** M5a covers explicit decision recording, separate candidate responses, Create Next Poll, and immutable history. M5b covers finalization/reopen and position-scoped replacement recommendations, tie-breaks, and Admin-directed replacement polls; not started. Majority qualification is guidance; Admin confirms Elected. Manual replacement rosters may use any historical names for this position, with an audited reason; no automated ranking/filtering. | See [requirements](../stories/WEB-NEXT-M5/requirements.md), [incremental plan](../stories/WEB-NEXT-M5/implementation-plan.md), and [M5 handoff](../stories/WEB-NEXT-M5/handoff.md). No backend integration, commit, merge, or deployment authorized. |
| **M6 — Integration readiness** | Finalize typed service/API contracts and contract tests; inventory verified backend matches/gaps, including nomination eligibility/session identity, candidate responses/lifecycle, decision history/replacements, and independent public aggregate result/participation projections. Document the future public API delta, manual adapter connection steps, explicit mock mode, and failure behavior. No HTTP integration or backend changes. | Backend developer reviews contract/gap accuracy; frontend and QA verify adapter seams. Product Owner approves readiness; integration remains a later, separately authorized phase. |

**Recommended order:** M3 foundation for all three experiences → M4 essential interactions across all three → M5 advanced Admin completion → M6 integration readiness. Do not spend the early milestones on advanced Admin workflows while Voter or Presentation surfaces remain incomplete. Each milestone retains focused tests and accessibility/responsive checks; approval is at milestone boundaries, not per component.
| E2.2 | E2 Nomination Workflow Clarity and Recovery | Preserve consolidation drafts on failure and navigation | P1 | Backlog; refine against E6.13 confirmed-list and draft-rebuild flow; retain only unsatisfied save-failure recovery criteria | US-009, E6.13 | [requirements](../stories/E2.2/requirements.md) |
| E2.3 | E2 Nomination Workflow Clarity and Recovery | Explain roster lock and provide pre-draft edit path | P1 | Backlog; verify remaining pre-draft edit/lock behavior against E6.13 before implementation | US-009, E6.13 | [requirements](../stories/E2.3/requirements.md) |
| E3.1 | E3 Round Setup and Candidate Roster | Prepare round 1 from the confirmed nominee list | P1 (proposed) | Accepted by Product Owner 2026-11-03; PR preparation pending. Delivers full-width, contained Round 1 setup and roster with save-before-start flow | E6.13, US-010; existing round-start confirmation | [requirements](../stories/E3.1/requirements.md) · [UX design](../stories/E3.1/ux-design.md) · [implementation plan](../stories/E3.1/implementation-plan.md) |
| E3.2 | E3 Round Setup and Candidate Roster | Preview next-round roster from saved decisions | P1 | Backlog | US-012, E5.2 | [requirements](../stories/E3.2/requirements.md) |
| E3.4 | E3 Round Setup and Candidate Roster | Make candidate rosters easy to review | P1 | Backlog | Round roster data; E7 target | [requirements](../stories/E3.4/requirements.md) |
| E4.1 | E4 Ballot Operations | Explain expected voter count and cutoff before start | P1 | Backlog | Round start/configuration | [requirements](../stories/E4.1/requirements.md) |
| E4.2 | E4 Ballot Operations | Show live results and voting status clearly | P1 | Approved scope implemented locally: admin live totals, manual-only close, and prototype-style post-close decisions; not complete pending viewer publication (E6.8/E6.11), presentation clear-on-start (E4.7), independent review findings, and merge | Round lifecycle; E4.5; E4.7; E6.8; E6.10/E6.11 | [requirements](../stories/E4.2/requirements.md) · [implementation plan](../stories/E4.2/implementation-plan.md) · [handoff](../stories/E4.2/handoff.md) · [QA report](../stories/E4.2/qa-report.md) |
| E4.3 | E4 Ballot Operations | Improve guest ballot mobile and recovery states | P1 | Backlog | US-011, E7.1 | [requirements](../stories/E4.3/requirements.md) |
| E4.6 | E4 Ballot Operations | Make the draft round's next action visible | P1 | Backlog | Round lifecycle; E4.1 | [requirements](../stories/E4.6/requirements.md) |
| E4.7 | E4 Ballot Operations | Hide the audience presentation when voting starts | P1 (proposed) | Backlog refinement; Product Owner direction recorded 2026-11-02; start-transition ownership and recovery behavior need implementation design | E4.1, E6.8, E6.10 | [requirements](../stories/E4.7/requirements.md) |
| E5.1 | E5 Results Review and Candidate Decisions | Make live result rankings and recommendations easy to scan | P1 | Backlog; revise for admin live totals and Audience Presentation-controlled viewer totals | US-012; PD-019; E6.8/E6.10 | [requirements](../stories/E5.1/requirements.md) |
| E5.2 | E5 Results Review and Candidate Decisions | Record unsaved and failed Elected/Advanced/Eliminated decisions | P1 | Backlog; align with PD-020/PD-023: preserve automatic majority elections for multiple openings; Admin records remaining decisions. Keep changes and errors explicit. | Candidate decision API; audit policy; US-012 | [requirements](../stories/E5.2/requirements.md) |
| E5.3 | E5 Results Review and Candidate Decisions | Start a fresh draft from saved Advanced decisions | P1 | Backlog; **Create Next Poll** is an explicit Admin action, with Advanced candidates preselected for review. Saving decisions alone creates no draft; historical polls remain unchanged. | E3.2, E5.2, PD-019/PD-023 | [requirements](../stories/E5.3/requirements.md) |
| E6.8 | E6 Election Completion and History | Present audience-controlled live voting results and elected outcomes | P1 (high) | Backlog; implement current-round totals shared only while Audience Presentation is on; candidate decisions remain admin-only | E6.9, E6.10, US-012, PD-019 | [requirements](../stories/E6.8/requirements.md) |
| E6.11 | E6 Election Completion and History | Reuse one participant link across an active session | P1 (high) | Backlog; stable session-level phase resolver and participant viewer remain unimplemented; API/security contract review required | US-008, US-011, US-012, E6.9, E6.10 | [requirements](../stories/E6.11/requirements.md) |
| E6.12 | E6 Election Completion and History | Show a session QR code in the presentation view | P2 (proposed future follow-up) | Defer until E6.8 and E6.11 are implemented; QR is not required for initial link delivery | E6.8, E6.11 | [requirements](../stories/E6.12/requirements.md) |
| E7.2 | E7 Accessibility and Responsive Administration | Audit and repair workflow semantics and keyboard access | P1 | Backlog | E7.1 | [requirements](../stories/E7.2/requirements.md) |
| E7.3 | E7 Accessibility and Responsive Administration | Validate responsive layouts for core workflows | P1 | Backlog | E7.1; approved device matrix | [requirements](../stories/E7.3/requirements.md) |
| US-014 | P1 Future Integration Discovery | Discover member directory integration | P2 (proposed future discovery) | Defer; integration is future scope and no system of record/access decision is approved | System of record and access decision | [requirements](../stories/US-014/requirements.md) |

## Defects / Follow-up

| ID | Area | Defect | Priority | Workflow status | Related story |
| --- | --- | --- | --- | --- | --- |
| DEFECT-001 | E1 Election and Position Progress | Position stepper shows “Progress unavailable” and “Action unavailable” when progress metadata is missing; verify the running API includes `progressStatus` and `nextAction` before treating this as an E1.2 regression. | P1 | Reproduction needed; check API version/response | [E1.2](../stories/STORY-E1.2/requirements.md) |

## Blocked / Decision Needed

| ID | Epic | Story | Priority | Workflow status | Dependencies | Requirements |
| --- | --- | --- | --- | --- | --- | --- |
| E2.4 | E2 Nomination Workflow Clarity and Recovery | Decide correction behavior after draft creation | P1 | Product decision needed | None; blocks E3.3 | [requirements](../stories/E2.4/requirements.md) |
| E3.3 | E3 Round Setup and Candidate Roster | Implement approved draft correction policy | P1 | Blocked | E2.4 | [requirements](../stories/E3.3/requirements.md) |
| E4.4 | E4 Ballot Operations | Document and validate device-profile limitations | P1 | Production policy decision needed | E8.2 | [requirements](../stories/E4.4/requirements.md) |
| E4.5 | E4 Ballot Operations | Reset a closed voting round and start a fresh attempt | P1 | Reset/retention decisions needed | E6 history; E8.2 | [requirements](../stories/E4.5/requirements.md) |
| E5.4 | E5 Results Review and Candidate Decisions | Show saved candidate decisions with a single undo action | P1 | Undo eligibility decision needed | Later-round roster behavior; E2.4/E3.3 | [requirements](../stories/E5.4/requirements.md) |
| E6.1 | E6 Election Completion and History | Define completion states and transition rules | P1 | Position lifecycle/finalization contract approved 2026-11-07 (PD-011/PD-020); refine unresolved ties, no-advancement outcomes, and election-level mapping before implementation | Remaining majority/runoff and candidate-decision cases | [requirements](../stories/E6.1/requirements.md) |
| E6.2 | E6 Election Completion and History | Show completion status in election and position lists | P1 | Blocked | E6.1; E1.1/E1.2 | [requirements](../stories/E6.2/requirements.md) |
| E6.3 | E6 Election Completion and History | Build navigable position history | P1 | Blocked by history access/privacy policy | E6.1, E6.4, E8.2 | [requirements](../stories/E6.3/requirements.md) |
| E6.4 | E6 Election Completion and History | Define historical result and report access | P1 | Product/security decision needed | E8.2 | [requirements](../stories/E6.4/requirements.md) |
| E6.6 | E6 Election Completion and History | Confirm elected people and mark position openings filled | P1 | Decision clarified/approved 2026-11-07 (PD-020): separate immutable election decision from audited Accepted/Declined response; requirements refinement and implementation remain | E6.1; candidate elected outcomes; response audit | [requirements](../stories/E6.6/requirements.md) |
| E6.7 | E6 Election Completion and History | Handle declined offers and select a replacement path | P1 | WEB-NEXT-M5 replacement rules approved 2026-11-11: Admin-directed invitations, same-position Advanced recommendations, tie-break polls, and unranked manual historical-name rosters; no-history Vacancy rule. Committee/quorum process remains out of scope | E6.6; position-scoped history and results; PD-018 | [requirements](../stories/E6.7/requirements.md) |
| E7.1 | E7 Accessibility and Responsive Administration | Approve accessibility target and test approach | P1 | Product decision needed | Jurisdiction/device requirements | [requirements](../stories/E7.1/requirements.md) |
| E8.1 | E8 Privacy, Audit, and Production Readiness | Resolve production identity and account lifecycle | P0 production | Production blocker | Identity, account and transport policy | [requirements](../stories/E8.1/requirements.md) |
| E8.2 | E8 Privacy, Audit, and Production Readiness | Define privacy, participation, and retention policy | P0 production | Product/privacy decision needed | Privacy and retention inputs | [requirements](../stories/E8.2/requirements.md) |
| E8.3 | E8 Privacy, Audit, and Production Readiness | Complete tenant and privacy security verification | P0 production | Partial POC coverage; production verification needed | US-002, E8.2, E6.4 | [requirements](../stories/E8.3/requirements.md) |
| E8.4 | E8 Privacy, Audit, and Production Readiness | Define operational readiness and recovery | P0 production | Operations/Product Owner decision needed | Scale, hosting, privacy and retention | [requirements](../stories/E8.4/requirements.md) |
| US-002 | P0 Security Foundation | Tenant data isolation | P0 | Partial local POC; full endpoint coverage not verified | Identity/membership; scoped guest links | [requirements](../stories/US-002/requirements.md) |
| US-003 | P0 Security Foundation | Maintain church users and permissions | P0 | Partial local POC; production identity unresolved | US-002, US-004, US-005 | [requirements](../stories/US-003/requirements.md) |
| US-013 | P1 History and Reporting | Historical reports and audit review | P1 | Not started; report details unresolved | E6.1, E6.4, E8.2 | [requirements](../stories/US-013/requirements.md) |

## Completed / Reconciled / POC Implemented

“POC implemented” records local behavior only. It does not mean formally accepted, merged, production-ready, or Done. Reconciled entries are closed as duplicate/covered scope and link to their closure evidence. No unnumbered story below has recorded Product Owner acceptance and merge evidence.

| ID | Epic | Story | Priority | Workflow status | Dependencies | Requirements |
| --- | --- | --- | --- | --- | --- | --- |
| E9.2 | E9 Bootstrap UI Modernization | Consolidate election access cards into reusable components | P2 (proposed) | Done; PR #25 merged 2026-11-02 | PR #21 position-workflow layout; E9.1 shared UI conventions | [requirements](../stories/E9.2/requirements.md) |
| E1.1 | E1 Election and Position Progress | Show meaningful election lifecycle status | P1 | Accepted by Product Owner 2026-10-22; implemented and merged (`70e41be`) | Election/position lifecycle data | [requirements](../stories/STORY-E1.1/requirements.md) |
| E1.2 | E1 Election and Position Progress | Show position progress and next action | P1 | Accepted by Product Owner 2026-10-21; PR #5 merged (`a23033e`) | E1.1 concepts; position workflow data | [requirements](../stories/STORY-E1.2/requirements.md) |
| E1.3 | E1 Election and Position Progress | Remove contradictory election setup notice | P1 | Closed; scope delivered by merged E1.1/E1.2; no separate implementation | E1.1, E1.2 | [requirements](../stories/E1.3/requirements.md) |
| E9.1 | E9 Bootstrap UI Modernization | Establish Bootstrap 5 design foundation and shared components | P1 (proposed) | Closed by Product Owner 2026-11-01 as partially delivered/deferred. NAD theme and page-specific UI slices merged in PRs #18, #19, #21; original shared-primitives and accessibility/device acceptance scope is not fully complete. See closure handoff; no blanket accessibility-conformance claim. | E7.1/PD-009 accessibility target and supported browser/device matrix remain open; residual workflow changes stay in owning E2-E7 stories; E9.2 remains separate | [requirements](../stories/E9.1/requirements.md) |
| E6.10 | E6 Election Completion and History | Approve session-link and presentation access policy | P1 (high) | Accepted by Product Owner 2026-10-23; policy recorded; no application implementation in scope. Current-session policy does not decide historical-report access | E6.11, E6.8, E8.2, PD-004, PD-006, PD-012 | [requirements](../stories/E6.10/requirements.md) |
| E6.13 | E6 Election Completion and History | Clarify nomination intake and consolidation stages | P1 | Product Owner approved 2026-11-02; implementation merged in PR #26 (`ef4b0bc`); known full-frontend-suite Annual Boards failures remain unrelated follow-up | E6.9, E6.10 | [requirements](../stories/E6.13/requirements.md) |
| E6.9 | E6 Election Completion and History | Review nominations, reveal, and share live list changes | P1 (high) | Implemented and merged in PR #26 (`ef4b0bc`); single-instance POC only; PD-005/E8.2 retention and multi-instance coordination remain production gates | US-008, E6.10; replaces separate refined-list step in US-009 | [requirements](../stories/E6.9/requirements.md) |
| E2.1 | E2 Nomination Workflow Clarity and Recovery | Make intake states and closure consequences clear | P1 | Accepted by Product Owner 2026-10-22; implemented and merged in PR #23 (`d015cec`) | US-008 | [requirements](../stories/E2.1/requirements.md) |
| E2.5 | E2 Nomination Workflow Clarity and Recovery | Restore current position workflow state on revisit | P1 | Accepted by Product Owner 2026-11-01; implementation, QA, and review merged in PR #23 (`d015cec`); known full-frontend-suite Annual Boards failures are unrelated follow-up | US-008, E2.1 | [requirements](../stories/E2.5/requirements.md) |
| US-001 | P0 Developer Foundation | Reproducible local database environment | P0 | Implemented locally; acceptance not recorded | Docker Compose, PostgreSQL, integration tests | [requirements](../stories/US-001/requirements.md) |
| US-004 | POC Identity and Onboarding | Register an administrator account | P0 | Implemented for local demonstration; acceptance not recorded | Identity persistence; US-002 | [requirements](../stories/US-004/requirements.md) |
| US-005 | POC Identity and Onboarding | Register a church | P0 | Implemented for local demonstration; acceptance not recorded | US-004, US-002 | [requirements](../stories/US-005/requirements.md) |
| US-006 | POC Identity and Onboarding | Register an election board and record attendance | P0 | Implemented locally; acceptance not recorded | US-005, tenant authorization | [requirements](../stories/US-006/requirements.md) |
| US-007 | P0 Election Setup | Configure a department election | P0 | Implemented for local setup; acceptance not recorded | US-005, US-002 | [requirements](../stories/US-007/requirements.md) |
| US-008 | P0 Nomination Workflow | Collect position nominations | P0 | Implemented for local POC; acceptance not recorded | US-007 | [requirements](../stories/US-008/requirements.md) |
| US-009 | P0 Nomination Workflow | Consolidate nominations into the first roster | P0 | Implemented for local POC; acceptance not recorded | US-008 | [requirements](../stories/US-009/requirements.md) |
| US-010 | P0 Round Setup | Configure a voting round | P0 | Implemented for local POC; acceptance not recorded | US-007, US-009 | [requirements](../stories/US-010/requirements.md) |
| US-011 | P0 Ballot Operations | Cast or replace a private ballot | P0 | Implemented for local POC; acceptance not recorded | US-010, active scoped voting link | [requirements](../stories/US-011/requirements.md) |
| US-012 | P0 Ballot Operations | Close and reveal a round | P0 | Implemented for local POC; acceptance not recorded | US-011 | [requirements](../stories/US-012/requirements.md) |

## Archived / Superseded

These records remain available for traceability but are not assignable active work. Reopen only if the Product Owner approves a materially different scope.

| ID | Story | Disposition | Requirements |
| --- | --- | --- | --- |
| E6.5 | Decide and design a results-only view for poll participants | Current-session audience and publication behavior is decided by E6.10 and implemented through E6.13 follow-up. Historical access remains in E6.4/E8.2/US-013; no separate current-session design story is needed. | [requirements](../stories/E6.5/requirements.md) |
| US-015 | Private voting rounds POC | Legacy implementation umbrella overlaps US-010–US-012 and E4/E5/E8; retain only as historical traceability. | [requirements](../stories/US-015/requirements.md) |

## Proposed Stories

Proposals are not approved or implementation-ready. Assign an ID and create detailed requirements only after Product Owner approval.

| Proposed story | Problem / outcome | Suggested priority | Dependencies / decisions |
| --- | --- | --- | --- |
| Persist election terms and scope elections by term | Replace the prototype-only term chooser and Add period alert with persisted election years/terms, term-scoped election listing, and historical navigation. Define term fields, migration/assignment of existing elections, and how departments/positions relate before implementation. | P1 (proposed, if real term management is required) | Product Owner decision on term semantics; existing elections/data migration; US-007 |

## Product Outcome

An administrator can onboard a church, establish its annual board, configure a department election with multiple positions/openings, collect and consolidate nominations, operate private voting rounds, and review aggregate outcomes without exposing voter-to-choice mappings. Current POC capability is a development baseline; production readiness and end-to-end acceptance remain outstanding.

## Backlog Rules

- Keep acceptance criteria, scope, decisions, and implementation evidence in each linked story requirements file and its handoff; keep this page as an index/dashboard.
- Do not mark a story Done without verified acceptance, required tests/reviews, and merge evidence per [development workflow](../development-workflow.md).
- Approved cross-story policies are recorded in the story/technical source of truth; unresolved product-wide decisions are tracked in [product-decisions.md](product-decisions.md).
- Preserve existing story IDs. Proposed `US-001`–`US-015` assignments are new identifiers for previously unnumbered work; E1–E8 identifiers are unchanged.
- Keep superseded or closed requirements linked in the archive for traceability; do not delete story files as part of routine backlog cleanup.
