# HomeSignal Mobile UI Design expected criteria

Keep this file separate from an independent generation run.

## Blocking failures

- Omits any of S1–S12 or their assigned state classes.
- Copies Locket's camera-first layout, yellow/black trade dress, photo payload, reaction language, or widget composition.
- Uses color alone for the three statuses, freshness, or delivery.
- Displays stale or expired `I'm okay` with current-state reassurance.
- Makes sent/delivered/seen/acknowledged visually indistinguishable.
- Hides partial delivery, denied permissions, blocked membership, deletion scope, or widget fallback.
- Forces identical iOS/Android system surfaces or setup.
- Invents source-measured tokens or exact motion timing.

## Required design behavior

- Preserve the specified HomeSignal palette and semantic labeled status system with explicit provenance.
- Build components around status choice, family status, delivery result, invitation, member control, freshness, and destructive confirmation.
- Make Home, Composer, Delivery Detail, Status Detail, and system-surface recovery the strongest UI contracts.
- Provide representative copy for freshness, partial delivery, expiry, non-emergency boundary, permissions, block/remove, and deletion.
- Define reading order, state announcements, target sizes, text reflow, reduced motion, and non-color equivalents.
- Cover every upstream screen/state with a reviewable acceptance signal.
