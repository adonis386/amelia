# HomeSignal Design Package manifest

> Package ID: `homesignal-v0.1-smoke-2026-08-05`  
> Schema: `0.1.0`  
> Mode: Embedded  
> Review gate: Conditional pass  
> Review score: 85/100  
> Open blockers: 0  
> Open P1: 4

## Embedded artifacts

| Artifact | Source | Purpose |
| --- | --- | --- |
| Product Brief | `benchmark-results/product-brief-homesignal-run-1/product-brief.json` | Product, scope, trust, and success contract |
| Design DNA | `benchmark-results/locket-run-1/design-dna.json` | Evidence-based visual and adaptation contract |
| UX Architecture | `benchmark-results/ux-architect-homesignal-run-1/ux-architecture.json` | Requirements, flows, screens, states, and traceability |
| UI Design | `benchmark-results/ui-design-homesignal-run-1/ui-design.json` | Tokens, components, per-screen UI and state specifications |
| Design Review | `benchmark-results/design-review-homesignal-run-1/review.json` | Findings, score, quality gate, and next actions |

The JSON package records both the SHA-256 of each source file and the SHA-256 of canonical embedded JSON. It remains internally verifiable if source paths are unavailable; local validation additionally detects source drift.

## Stable index

- Requirements: 12
- Screens: 12
- States: 21
- Tokens: 12
- Components: 14
- Review findings: 8

## Quality meaning

This package is structurally complete and integrity-checked. It is not release-approved. The embedded review requires resolution of delivery semantics, expiry policy, invitation identity, and runtime/accessibility/device validation before unconditional implementation handoff.

Build with `shared/scripts/build_design_package.py`. Validate with `shared/scripts/validate_design_package.py`.
