# Margin Product Brief

> Mode: Create  
> Platform: iOS first  
> Date: 2026-08-05  
> Confidence: Medium

## 1. Summary

Margin turns five available minutes into one durable page in a private chronological volume. It transfers Finch's principle that a small action should create immediate meaningful feedback, while rejecting the pet, reward economy, streak loss, repair debt, and game-like expression. The user's writing—not a score or dependent character—is the accumulated value.

## 2. Source ledger and assumptions

| ID | Kind | Input | Limitation |
| --- | --- | --- | --- |
| S1 | Document | `benchmarks/finch-inspired-self-care/prompt.md` | Benchmark premise, not external market research |
| S2 | Prior analysis | `benchmark-results/finch-run-1/design-dna.json` | Supports transfer decisions; does not prove target demand |

Key assumptions are that local-only storage can support the first prototype, a volume of pages can motivate without extrinsic rewards, and a weekly rhythm can remain non-punitive. Each is explicitly scheduled for validation.

## 3. Problem, audience, and jobs

Adults with irregular time may treat one missed day as failure and abandon a creative-writing routine before it produces useful work. Margin is for people who want short, private sessions and an easy return after lapses—not professional collaboration, classrooms, children, public publishing, or AI-authored prose.

- Functional: begin quickly and preserve something worth revisiting.
- Emotional: return without debt, shame, or lost progress.
- Identity hypothesis: let a growing body of authored pages provide evidence of being a writer.

## 4. Value proposition and principles

For adults with irregular time who want a private creative-writing practice, Margin turns five available minutes into a durable page through an immediate editor and personal volume, unlike streak trackers or blank documents, while never punishing lapses or generating the writing.

1. **The writing is the reward** — completion shows the page, not currency or levels.
2. **Return without debt** — prior pages remain intact and no broken-chain state exists.
3. **First words before setup** — prompt or Blank page precedes reminders and preferences.
4. **Private and recoverable by default** — local draft truth and failure recovery are explicit.
5. **Gentle structure** — five minutes is permission to begin, not a contest or hard stop.

## 5. Product mechanism and scope

Activation occurs when the first fragment is saved and visibly added to Volume 01. The loop is:

```text
Prompt or Blank page → write → local autosave → save page → quiet completion → revisit/add another page
```

The MVP includes Today, a local-first editor, completion feedback, chronological Volume, page detail/edit/delete/export, flexible rhythm, optional reminders, failure recovery, and accessibility behavior. It excludes pets, currencies, streak repair, social features, AI prose, mandatory accounts/cloud/notifications, and Android implementation.

## 6. Constraints and trust boundaries

- iOS-first and native; Android outcome parity is documented separately.
- Prose is private local content by default and must not leak through notifications, analytics, or implicit export.
- Autosave, saved page, export, and any future cloud backup remain semantically distinct.
- Offline use cannot block the writing loop.
- Missed days never cause loss, repair debt, shame, or urgency.
- Save status and completion survive large text, VoiceOver, Reduce Motion, color removal, and keyboard pressure.

## 7. Risks, hypotheses, and validation

| Risk or hypothesis | Why it matters | Earliest validation | Decision informed |
| --- | --- | --- | --- |
| Visible timer may create pressure | Changes the core editor tone | Compare hidden, elapsed, and optional countdown prototypes | Default time treatment |
| A saved page is enough reward | Tests the core mechanism | Seven-day diary prototype without extrinsic rewards | Retain or revise volume loop |
| Prompt plus Blank reduces uncertainty | Balances direction and authorship | Measure first-word time and comprehension | Prompt prominence |
| Local-only storage may violate durability expectations | Data loss would break trust | Interview and test storage-copy comprehension | Whether iCloud blocks beta |
| Weekly rhythm may become a disguised streak | Could recreate lapse pressure | Test variants after a simulated lapse | Keep, revise, or remove rhythm |

## 8. Success signals and guardrails

Success means users can begin before setup, save and find a page, return after lapses without loss framing, and recover interrupted work. Rates for first word, first saved page, voluntary return, rereading/export, and reminder opt-in remain TBD until baseline research. Reproducible data loss, prose exposure, punitive lapse interpretation, or supported-accessibility core-task failure blocks release.

## 9. UX handoff

UX must cover first use, repeat writing, lapse return, volume management, offline/save recovery, and reminder management. Durable objects are Draft, Page, Volume, Prompt, and Reminder preference. Required states include prompt failure, editor autosave, restored draft, offline, retained-text save failure, volume loading/index failure, lapse return, notification denial/settings recovery, and confirmed deletion.

## 10. Open decisions

- Timer treatment before visual production.
- Local-only versus iCloud-backed beta before implementation commitment.
- Reliable delete undo versus irreversible confirmation.
- Neutral weekly rhythm expression after lapse-comprehension research.
