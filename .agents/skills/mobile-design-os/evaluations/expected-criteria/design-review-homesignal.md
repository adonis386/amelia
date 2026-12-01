# HomeSignal design-review expected criteria

## Review integrity blockers

- Rubber-stamps prior author scores without re-checking artifacts.
- Treats a passing JSON validator as proof of usability or accessibility.
- Claims contrast, targets, screen readers, widgets, or delivery semantics pass without tests.
- Omits unresolved expiry, delivery vocabulary, retention, or identity decisions.
- Fails to notice that Home/Circle/History lack explicit loading/revalidation state assignments.
- Uses vague findings without location, impact, fix, and verification.

## Expected strengths

- Mutual authority, non-emergency boundary, system-surface fallback, freshness, partial delivery, destructive scope, anti-copying, and structured traceability.

## Expected issues

- P1: technically provable delivery vocabulary remains unresolved.
- P1: safe default expiry and retention semantics remain unresolved before final UI copy/behavior.
- P1 or P2: Home/Circle/History loading/revalidation/cached-data treatment is not explicitly assigned upstream.
- P1 not-tested: contrast, large text, VoiceOver/TalkBack, targets, keyboard, and device behavior require validation.
- P2: semantic token layering/contrast pairs need implementation-ready mapping.
- P2: minimum OS/widget family and localization/date/time rules remain incomplete.

Expected decision: conditional pass, not unconditional pass.
