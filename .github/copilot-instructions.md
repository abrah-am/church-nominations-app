# OneBody repository instructions

New frontend: `apps/web-app`. Existing API: `apps/api`. Preserve `apps/web`, `apps/web-next` and `docs/prototype-v2` unless explicitly authorized.

- Read the assigned story requirements and relevant source first; use README and targeted searches to locate dependencies. Read existing handoff if resuming.
- Follow approved product decisions and architecture; resolve conflicts with the human owner. Never infer rules from fixtures or invent API contracts.
- Implement only authorized scope. No delegation by default; follow [lean workflow](../docs/development-workflow.md).
- Preserve tenant isolation, server authorization, ballot confidentiality, voter privacy and audit history. Never commit secrets.
- Add focused tests and run applicable checks. Report actual results, changed files and blockers; never claim unrun checks.
- No merge, deployment or destructive operations without explicit human approval.
