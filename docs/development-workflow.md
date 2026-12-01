# OneBody — Lean development workflow

The human Product Owner owns product decisions, architecture, priorities, acceptance and merge/deployment authorization. ChatGPT may prepare stories, documentation and reviews; a single implementation agent (Copilot or Codex) normally codes and tests. Specialist agents are optional, not a mandatory chain.

This workflow supersedes the former multi-agent lifecycle for new work. Historical story artifacts remain valid evidence; do not rewrite or delete them.

## 1. Refine and approve

Use the repository as source of truth: product vision, backlog, product decisions, architecture, relevant API contracts and approved Prototype V2. Read only relevant sections, expanding for correctness and security. Create one `docs/stories/<ID>/requirements.md` using the [template](stories/template.md). Record dependencies, scope, acceptance criteria, exclusions and validation. Backlog inclusion is not implementation authorization. Human approval of a ready story plus an explicit implementation request authorizes routine implementation decisions; separate plans are only needed for complex or risky changes.

## 2. Implement

Start a fresh focused session per story when practical. Inspect branch and working tree; preserve unrelated work. Use the assigned branch or create one if authorized. Implement directly, without automatic delegation. Reuse validated components selectively; new frontend work targets `apps/web-app`. Do not copy the mock election engine. Existing apps and prototype are reference material. API contracts must be verified before integration.

Significant UX changes need human-approved visual references (existing approved designs may suffice); check desktop/mobile, keyboard access and relevant interaction states. Escalate unresolved product rules, material scope/architecture changes, major dependencies and security-sensitive or destructive operations before proceeding.

## 3. Validate and review

Run focused tests first, then applicable lint, type/build and regression checks. Record commands, pass/fail/not-run status and diagnostic excerpts for failures. Validate responsive UI at 1440, 390 and 320px where applicable. Compare significant UI changes to approved references. Independent review by a human or separate reviewer is required for security, privacy, tenant isolation, authorization, ballot integrity, audit and destructive/data migration changes. Use specialists for complex UX, QA or architecture as needed. Never claim delegation or tests that did not occur. Resolve critical/high findings before acceptance; do not waive security or integrity defects to save tokens.

## 4. Accept and close

Report acceptance criteria, changed files, checks, review findings, limitations and verification steps in the PR or story. Human acceptance is required; merge and deployment require explicit authorization. Update backlog and record PR/commit evidence when closed. Do not mark completed merely because code exists.

## 5. Resume and context

Read story and relevant files first. For unfinished work, use a concise PR note or handoff containing branch, changes, checks, decisions, blockers and exact next action. Read historical handoff when resuming older work. Extra design, plan, QA and review documents are optional unless risk requires durable evidence. Avoid repeated summaries and unrelated context.

## Standard implementation prompt

Implement <ID> using its requirements file. Stay within scope, follow repository instructions, implement directly without delegation, run applicable checks and report changed files, results and blockers. Do not merge or deploy.
