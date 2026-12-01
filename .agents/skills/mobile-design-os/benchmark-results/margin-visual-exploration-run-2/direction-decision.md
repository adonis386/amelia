# Margin visual direction decision — run 2

> Date: 2026-08-05  
> Change mode: `replace`  
> Original decision: **Kinetic Manuscript**  
> Retrospective status: **rejected as poster-dominant after mobile-first Skill revision**  
> Evidence type: author-directed image-generation study, not user research or implementation proof

## Why this exploration exists

The first Margin prototype was coherent and calm, but its warm cream canvas, editorial serif type, rust accent, rounded surfaces, and restrained paper metaphor sat too close to a common AI-generated wellness/editorial cluster. The second run intentionally keeps Margin's private, non-punitive five-minute writing task while replacing that visual world.

Product anchors that may not change:

- Writing is local and private by default.
- Returning after an absence is neutral; there is no streak loss or shame.
- The primary task must remain obvious within one glance.
- Saved writing, drafts, permission denial, and recovery remain legible.
- The app must still behave like an iOS product rather than a poster placed inside a phone.

## Five explored directions

| Direction | Reference families | Signature composition | Outcome |
| --- | --- | --- | --- |
| Spectral Aperture | scientific instruments, camera optics, light studies | dark field, luminous aperture, precise reading marks | Rendered; memorable but made writing feel measured and technical |
| Riso Volume | risograph print, independent magazines, protest posters | overprinted color, cropped display type, physical ink energy | Rendered; strongest raw identity but too poster-like for daily long-form use |
| Kinetic Manuscript | Swiss editorial systems, kinetic typography, manuscript marks | type as the primary image, asymmetric scale shifts, yellow action field, red cursor/brackets | Rendered and selected |
| Lacquer Folio | Japanese lacquerware, archival folders, bookbinding | deep lacquer planes, restrained seams, page-edge reveals | Screened out before rendering; material drama risked overpowering the writing task |
| Daylight Archive | library finding aids, daylight interiors, index typography | pale index field, vertical chronology, quiet typographic filing system | Screened out before rendering; insufficient distance from the first polished editorial direction |

Only three directions were rendered. The other two were explored at art-direction level and rejected before image production; they are not visual evidence.

## Rendered-candidate score

Each check is scored from 1–5. These are author judgments used for selection, not independent evaluation results.

| Direction | Memory | Distinct skeleton | Category-swap resistance | Native-task clarity | Expansion potential | Total |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Spectral Aperture | 4 | 4 | 4 | 3 | 3 | 18/25 |
| Riso Volume | 5 | 5 | 5 | 3 | 3 | 21/25 |
| Kinetic Manuscript | 5 | 5 | 5 | 4 | 4 | **23/25** |

## Selected visual world

### Design thesis

Margin treats the written word as the visual asset. The interface should feel like a living manuscript under composition: oversized words establish intention, a signal-yellow field marks the active invitation, and thin red marks behave like a cursor or editor's bracket. Fancy comes from typography, proportion, negative space, and a controlled print vocabulary—not gradients, glass, shadows, illustration, or stacked cards.

### Expression budget

- One dominant condensed display statement per primary screen.
- One signal-yellow action field or page-edge device per screen, not both repeatedly.
- Red is reserved for insertion cursors, editorial brackets, warnings, and the selected Volume tab.
- System sans remains responsible for navigation, controls, dates, metadata, and settings.
- Monospaced text may appear in short excerpts or annotations; it must not carry long reading passages.
- White remains the dominant canvas. Black provides structure. No decorative imagery is required.

### Delight thesis

The delight is seeing language acquire physical presence as the user writes: a cursor becomes a graphic accent, a saved title becomes a typographic object, and moving between Today, Editor, Volume, and a page feels like moving through scales of the same manuscript.

### Motion direction for implementation

- Entering Editor: the yellow prompt field narrows into the vertical `PROMPT` spine while the title baseline settles into place.
- Saving: the red cursor resolves into a bracket and the page title compresses into the Volume row.
- Opening a page: the selected Volume row expands in place; avoid generic card zooms.
- Use short, interruptible transform/opacity motion and provide a Reduce Motion path. No motion has been implemented or tested in this run.

## QA notes from the five-screen expansion

- Today originally repeated Today/Volume navigation at both the top and bottom. The final candidate removes the top duplicate and keeps the bottom tab bar as the only primary navigation.
- The regenerated Editor uses one correctly spelled horizontal prompt and a single `PROMPT` label on the yellow spine; the earlier garbled generation was rejected.
- Settings visibly disables Reminder Time when notifications are unavailable and keeps writing available without permission.
- The selected screens retain iOS status, navigation, keyboard, tab, and settings patterns, but their exact metrics have not been measured.

## Open risks before implementation approval

1. Oversized condensed type needs alternate compositions for Dynamic Type rather than simple proportional scaling.
2. The visual intensity of the Today headline and yellow action field needs comprehension testing with repeated daily use.
3. The Editor concept is exported as an edge-to-edge screen while four other concepts include a visible hardware frame; presentation framing should be normalized without changing the UI.
4. Contrast, touch targets, VoiceOver order, keyboard avoidance, Reduce Motion, persistence, lifecycle restoration, and notification permission behavior remain untested.
5. Failure, loading, empty, offline, delete confirmation, and saved-sheet states still use the run-1 visual direction and must be migrated before calling this a complete redesign.

## Retrospective decision boundary

Kinetic Manuscript is no longer approved for a coded or interactive prototype. Its oversized display hierarchy, static-screen selection method, and weak repeated-use evidence would fail the revised app-likeness, hundredth-use, state-continuity, reference-balance, and mobile score gates. Keep this run as a negative regression example and art-direction exploration only. It does not replace the open P1 conditions in the Margin Design Package.
