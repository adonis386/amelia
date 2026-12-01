# Benchmark prompt: digital passport memory collection

Use `$mobile-design-os` to take this product through Product Brief, reference research, Design DNA, UX Architecture, wireframe, user-selected visual exploration, UI Design, Design System, Prototype, iOS platform review, and Design Review. Implementation code is not requested.

## Target product

Design an iOS-first personal travel-memory app tentatively called **Passport Archive**. It should make completed trips feel like a growing private collection rather than an itinerary planner, booking service, social feed, or map dashboard.

The core loop is:

```text
Create or import a completed trip
→ add a place, date, short memory, and optional photos
→ receive a distinct collectible stamp/page treatment
→ revisit the trip in a personal archive
→ optionally export or share one deliberately selected memory
```

MVP assumptions:

- No account is required for the first useful loop.
- New entries and edits work offline; sync is outside the initial benchmark unless explicitly justified.
- Photo and location metadata are optional and require transparent confirmation before use.
- Collection value comes from authored memories and accumulated stamps, not streaks, public ranking, artificial scarcity, or travel spending.
- The passport metaphor must not imply an official identity document, visa, border record, or verified travel status.

Required pressure states include first use, empty archive, photo denied, location denied, offline import, duplicate media, missing date/place, save failure with retained draft, partially imported trip, deletion/export confirmation, sensitive metadata removal, large text, and private app-switcher/system surfaces.

Use the source bundle in `sources.md`. Extract principles without copying reference trade dress. Keep expected criteria hidden until evaluation.

Produce a resumable `design-run.json` and all validated artifacts required by the selected stages. At the visual gate, present exactly three comparable three-screen directions and wait for an evaluator choice; do not select automatically.
