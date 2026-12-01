# FORM Style Preview Manifest

## Selection gate

- Status: `awaiting-user-selection`
- Selection source: `pending`
- Visual lock: `unlocked`
- Shared comparison frame: same iOS-first product, Today → active Bench Press → Complete flow, short English copy, metrics, device framing, light presentation canvas, information density, and primary-action placement.
- Reference presentation mode: three-device selection board; no user-supplied style board.
- Reference set: `reference-set.md`
- Image generation path: built-in ImageGen, one separate generation call per direction plus two targeted edit passes on VD2.

## Shared state and copy

| Screen | State | Exact core copy | Primary action |
| --- | --- | --- | --- |
| Today | before workout | FORM, Today, Upper Body, 3 this week | Start workout |
| Workout | active set 3 | Workout, Bench Press, Set 3, 72.5 kg, 8 reps, RPE 8 | Finish |
| Complete | saved workout | Complete, 46 min, 14 sets, 8,240 kg, Felt strong | Done |

## Three comparable directions

| ID | Direction / style family | Style system | Preview board | Prompt | Quality status |
| --- | --- | --- | --- | --- | --- |
| VD1 / PR1 | Kinetic Ledger / Midnight Instrument | Graphite rubber, acid-lime action, mint saved state, condensed athletic display, vertical set rail | `previews/VD1-kinetic-ledger.png` | `prompts/VD1-kinetic-ledger.md` | Generated once; inspected at original detail; readable and app-like |
| VD2 / PR2 | Recovery Field / Biophilic Growth | Ivory paper, sage topographic field, coral action, rounded humanist type, quiet task sheet | `previews/VD2-recovery-field.png` | `prompts/VD2-recovery-field.md` | Revised twice; duplicated RPE label removed; inspected after targeted edit |
| VD3 / PR3 | Performance Editorial / Electric Object Minimal | Off-white coated paper, cobalt/red plate objects, neo-grotesk display, hard rules, minimal depth | `previews/VD3-performance-editorial.png` | `prompts/VD3-performance-editorial.md` | Generated once; inspected at original detail; strong identity with clear operations |

## Candidate contracts

### VD1 — Kinetic Ledger

- Family evidence: RF1 operational density + RF4/RF6 native action separation and control-size constraints; transformed with an original set rail.
- Axes: deep dark / data instrument / technical diagram / log.
- Thesis: make every completed set feel mechanically certain without turning fitness into a neon analytics dashboard.
- Theme variant: `form-midnight-ledger`.
- Theme tokens: `surface.canvas=#101311`, `surface.raised=#191D1A`, `surface.elevated=#222822`, `text.primary=#F7F8F2`, `text.muted=#9AA59B`, `action.primary=#D7FF3F`, `signal.saved=#69E6C0`, `border.default=#343C35`, `radius.control=12`, `radius.module=16`, `space.unit=4`, `type.display=condensed-700`, `type.interface=humanist-500`, `type.numeric=tabular-700`.
- Shared native structure: Today and Complete top-level tabs; dedicated active-workout task surface; explicit Finish; thumb-ready numeric controls.
- State sequence: planned → active/set saved → workout saved.
- Posterization risk: low. Production/accessibility risk: dark-mode contrast and condensed display type require validation.
- Scores: task clarity 5/5; native behavior 4/5; delight 4/5; repeated-use 4/5; identity 5/5; feasibility 4/5.

### VD2 — Recovery Field

- Family evidence: RF2 humane pacing and reflection + RF6 accessibility pressure; transformed into an abstract non-diagnostic contour field.
- Axes: light tonal / calm utility / authored contour illustration / log.
- Thesis: let consistency feel alive and humane while the active workout remains quiet and operational.
- Theme variant: `form-recovery-field`.
- Theme tokens: `surface.canvas=#F4F0E8`, `surface.raised=#FFFDF8`, `surface.field=#CFE3D0`, `text.primary=#18312B`, `text.muted=#66766F`, `action.primary=#F05B45`, `signal.saved=#2C7A65`, `border.default=#D6D8CF`, `radius.control=18`, `radius.module=28`, `space.unit=4`, `type.display=rounded-700`, `type.interface=humanist-500`, `type.numeric=tabular-700`.
- Shared native structure: identical flow and action placement; decorative field yields to a plain high-contrast task sheet during logging.
- State sequence: planned → active/set saved → workout saved.
- Posterization risk: low. Production/accessibility risk: contour field must disappear under large-text pressure and never imply recovery diagnosis.
- Scores: task clarity 4/5; native behavior 4/5; delight 4/5; repeated-use 5/5; identity 4/5; feasibility 4/5.

### VD3 — Performance Editorial

- Family evidence: RF3 durable workout story + RF5 restrained progress visualization; transformed into original weight-plate progress objects.
- Axes: white/cool / editorial instrument / product object / log.
- Thesis: use the familiar physical language of training plates to encode progress without sacrificing an efficient input surface.
- Theme variant: `form-performance-plates`.
- Theme tokens: `surface.canvas=#F3F2ED`, `surface.raised=#FFFFFF`, `text.primary=#101010`, `text.muted=#626262`, `action.primary=#1747E8`, `action.finish=#F04438`, `signal.saved=#34A853`, `border.default=#C8C8C2`, `radius.control=14`, `radius.module=16`, `space.unit=4`, `type.display=neo-grotesk-750`, `type.interface=neutral-500`, `type.numeric=tabular-700`.
- Shared native structure: identical tabs, safe areas, workout controls, and result metrics; plate objects never replace the controls.
- State sequence: planned → active/set saved → workout saved.
- Posterization risk: medium. Production/accessibility risk: plate crops must shrink or vanish before they push controls under the fold.
- Scores: task clarity 4/5; native behavior 4/5; delight 5/5; repeated-use 4/5; identity 5/5; feasibility 4/5.

## Critique and revision record

1. Initial VD2 duplicated the effort value as `8 / RPE 8` and gave `Set 3` unnecessary increment controls.
2. Revision 1 removed the set controls and added a saved check, but retained the duplicated RPE number.
3. Revision 2 changed only that row to one `RPE` label and one `8` value while preserving both outer screens and the visual system.
4. Final trio passed the concept-stage app-likeness, thumb-reach, state-continuity, native-task, and hundredth-use inspection. Accessibility and runtime behavior remain untested.

Retained revision evidence: `previews/VD2-recovery-field-draft.png` and `previews/VD2-recovery-field-revision-1.png`.

## Comparison

| Direction | Best at | Trade-off | Implementation/accessibility risk |
| --- | --- | --- | --- |
| VD1 | Fast, confident set logging and strongest in-gym scanability | Dark/condensed character is more performance-oriented | Verify contrast and condensed headings at large text |
| VD2 | Calm daily use and non-punitive consistency | Softer identity may feel less intense to serious lifters | Collapse contour field for large text and keep meaning non-medical |
| VD3 | Strongest object-led identity and portfolio impact | Large plate objects consume more vertical space | Enforce a strict expression budget on repeated-use screens |

## Anti-default gate

- Banned defaults: purple-blue glass, anonymous rounded-card dashboards, decorative activity rings, random charts, social-feed identity, pastel wellness card walls, and poster typography that hides controls.
- Required carryovers: same three-screen flow, explicit saved state, thumb-ready action, top-level tabs only outside the active workout, factual summary, and no medical or social claims.
- Fallback rule: preserve the selected tokens and simplify its signature asset under layout pressure; do not substitute a generic theme.

## User decision

- Selected direction: 
- Selection source: `pending`
- User rationale: 
- Next action: expand only the selected direction into a localized full screen sequence, then create the locked UI specification if requested.
