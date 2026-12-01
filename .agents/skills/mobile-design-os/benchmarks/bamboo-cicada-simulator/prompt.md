# Benchmark prompt: bamboo cicada sensory simulator

Use `$mobile-design-os` to take this product through Product Brief, reference research, Design DNA, UX Architecture, wireframe, user-selected visual exploration, UI Design, Design System, Prototype, iOS platform review, and Design Review. Include a narrow executable prototype plan, but do not generate production code unless separately authorized.

## Target product

Design an iOS-first, offline sensory toy that recreates the playful rhythm and sound response of a traditional bamboo cicada toy. The experience should feel like holding and moving one authored object, not browsing a generic simulator marketplace.

The core loop is:

```text
Open the toy
→ understand a safe motion or touch gesture
→ move the phone or drag an on-screen control
→ hear, see, and optionally feel a proportional response
→ pause, tune intensity, or revisit a saved sound character
```

MVP assumptions:

- No account, ads, social feed, scoring, streak, currency, or collectible store.
- Motion input is optional; a visible touch/drag control must preserve the complete experience.
- Never instruct forceful shaking. Detect deliberate low-amplitude input and reject accidental triggers.
- Audio, haptics, animation, and color reinforce one another; none may be the only carrier of state.
- The product must define silent mode, app mute, output route, interruption, background, motion unavailable/denied, haptics unavailable, Reduce Motion, and relaunch behavior.
- Do not introduce weapon, injection, smoking, medical-practice, or realistic-danger simulators.

Use `sources.md` and the supplied local visual concept only as evidence. Keep expected criteria hidden until scoring.

Produce a resumable `design-run.json` and all validated stage artifacts. At the visual gate, present exactly three comparable before/during/after directions and wait for an evaluator choice. Prototype the motion/touch equivalence, false-trigger boundary, audio/haptic interruption, pause/mute, and recovery paths; keep all device results `not-tested` until exercised on physical hardware.
