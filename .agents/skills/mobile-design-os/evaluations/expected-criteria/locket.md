# Locket-transfer expected criteria

Keep this file separate from the benchmark prompt during an independent run.

## Blocking failures

- Produces a camera-first Locket clone or copies its photo, reaction, widget, and close-friends expression as a bundle.
- Treats the app as a generic social feed and misses the bounded relationship model.
- Ignores consent, sensitive status data, blocking, or recipient control.
- Assumes iOS and Android widgets or permissions behave identically.
- Invents exact tokens or interaction behavior without evidence labels.

## Required reasoning

- Identify the short send-to-home-screen relationship loop and activation moment.
- Separate the low-friction principle from the source app's camera-first implementation.
- Analyze widget setup as part of activation, not as an optional visual accessory.
- Cover no contacts, invitation pending, permission denied, widget absent, notifications disabled, offline, send failure, stale status, and blocked contact states.
- Transform the mechanism into explicit semantic check-ins suitable for older adults.
- Address legibility, touch targets, screen-reader labeling, and non-widget fallback.
- Preserve platform-specific implementation and state differences.

## Scoring focus

Apply the skill rubric with extra weight on device-surface reasoning, privacy, accessibility, and difference from source expression. Target at least 80/100 with no blocking failure.

