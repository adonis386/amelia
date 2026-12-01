# Mobile Design OS pipeline contract

Use `design-run.json` as a resumable ledger, not as a replacement for stage artifacts.

## Stage order

Keep these stage IDs and order:

1. `product-brief`
2. `reference-research`
3. `design-dna`
4. `ux-architecture`
5. `wireframe`
6. `ui-design`
7. `design-system`
8. `prototype`
9. `platform-guidelines`
10. `design-review`
11. `code-handoff`

Allowed statuses are `pending`, `in-progress`, `awaiting-user`, `blocked`, `complete`, and `not-required`.

## Evidence rules

- A `complete` stage has at least one output and a passing structural validation record.
- `not-required` includes a reason in `notes`.
- `awaiting-user` names the required decision in `notes`.
- `blocked` names the missing authority, input, tool, or external state.
- Artifact paths are relative to the run directory when possible.
- Runtime, device, accessibility, user-study, and external-review evidence remain separate from structural validation.
- A downstream stage may be structurally complete while a product-level decision remains conditional.

## Valid progression

- At most one stage is `in-progress`.
- A stage may be pending after an earlier optional stage is `not-required`.
- Do not mark a later stage `complete` when a required upstream stage is still `pending`, `in-progress`, `awaiting-user`, or `blocked`.
- UI Design may pause at `awaiting-user`; Design System and Prototype remain pending until the visual lock is valid.
- Code Handoff may remain `not-required` for design-only runs.

## Run-level decisions

Record user choices and material assumptions with stable IDs. Include decision, source (`user`, `user-delegated`, `evidence`, or `assumption`), date, affected stages, and rationale.

Never record a license, external evaluator decision, device pass, or accessibility pass as an assumption.
