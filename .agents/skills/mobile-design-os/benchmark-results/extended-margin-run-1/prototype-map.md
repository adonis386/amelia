# Margin Prototype Map

Nodes: 35; transitions: 72; UI screens: 5; evidence status: `planned`.

This is a state-complete behavior contract, not an executable prototype. Runtime statuses remain untested until the mapped flows run on a target.

## UI → prototype coverage

| Screen | UI states | Prototype nodes | Interactions | Acceptance signals |
| --- | ---: | ---: | ---: | --- |
| S1 | 10 | 10 | 3 | Blank page remains operable during prompt loading/failure.; A seven-day lapse produces no punitive or lost-content treatment.; Large text and VoiceOver can reach both entry choices and Settings. |
| S2 | 9 | 9 | 4 | Force-quit restores latest retained text.; Injected save failure leaves prose visible and retry/export accessible.; Repeated Save for one pending operation creates only one page.; At large text with keyboard visible, Save and Close remain reachable. |
| S3 | 8 | 8 | 3 | Confirmed rows remain usable during reindex.; Index failure never claims pages were deleted.; Lapse state contains no broken/repair language.; Large text preserves every page and recovery action. |
| S4 | 4 | 4 | 3 | Edit preserves page identity.; Export cancellation changes nothing.; Delete cannot complete without named confirmation and failure leaves the page present. |
| S5 | 4 | 4 | 3 | No system prompt appears before explicit Continue.; Denial leaves writing available.; Settings return reflects actual permission.; Notification preview contains no prose, title, count, or lapse claim. |

## State nodes

| Node | Screen/state | Primary action | State feedback |
| --- | --- | --- | --- |
| `P-S1-ST1` | S1/ST1 | Use prompt; Start blank page | Opening either choice presents S2 immediately. |
| `P-S1-ST2` | S1/ST2 | Start blank page | No global spinner or focus change. |
| `P-S1-ST3` | S1/ST3 | Start blank page; Retry prompt | Retry updates only the region and announces resolution once. |
| `P-S1-ST4` | S1/ST4 | Use this prompt; Start blank page | Selected prompt appears as optional context in S2. |
| `P-S1-ST8` | S1/ST8 | Resume; Start fresh; Review/discard | Resume opens the same draft ID; Start fresh states the old draft remains. |
| `P-S1-ST17` | S1/ST17 | Start or resume writing; Open Volume | Normal entry opens with all prior content intact. |
| `P-S1-ST18` | S1/ST18 | Keep writing; Set a reminder later | No automatic system prompt. |
| `P-S1-ST19` | S1/ST19 | Open reminder settings | Foreground refresh corrects stale permission/time truth. |
| `P-S1-ST20` | S1/ST20 | Open Settings; Continue without reminders | Settings return refreshes status. |
| `P-S1-ST23` | S1/ST23 | Reach every primary/secondary action by scroll and assistive order | No clipped prompt, hidden Blank page, or color-only selected state. |
| `P-S2-ST5` | S2/ST5 | Type; Close | Close returns directly because no content exists. |
| `P-S2-ST6` | S2/ST6 | Continue writing; Close and keep draft | Status changes once to ST7 or ST10 without moving focus. |
| `P-S2-ST7` | S2/ST7 | Continue; Save page; Close and keep draft | VoiceOver announces the status once, not per keystroke. |
| `P-S2-ST8` | S2/ST8 | Continue; Save page; Review/discard | No duplicate draft or overwrite of another draft. |
| `P-S2-ST9` | S2/ST9 | Write; Save locally; Close and keep draft | Core editing and save behave normally. |
| `P-S2-ST10` | S2/ST10 | Retry; Continue editing; Copy or export text; Open Volume when safe | Retry uses stable ID; success creates one page and announces it. |
| `P-S2-ST11` | S2/ST11 | Open Volume; Done; Set reminder later or Not now after first page | No score/confetti; interruption still leaves exactly one saved page. |
| `P-S2-ST21` | S2/ST21 | Cancel; Discard draft | Cancel returns focus to Close; failure preserves content and says it remains. |
| `P-S2-ST23` | S2/ST23 | Edit, save, close, recover, and dismiss keyboard through accessible controls | VoiceOver order remains navigation, prompt context, prose, status; status does not interrupt typing. |
| `P-S3-ST12` | S3/ST12 | Start writing | Action opens S2 through the normal blank entry. |
| `P-S3-ST13` | S3/ST13 | Wait; Return to Today | Timeout becomes ST16 instead of spinning indefinitely. |
| `P-S3-ST14` | S3/ST14 | Open page; Return to Today | Opening uses stable page ID and preserves list position on return. |
| `P-S3-ST15` | S3/ST15 | Open visible page; Continue browsing | Success quietly refreshes; failure becomes ST16. |
| `P-S3-ST16` | S3/ST16 | Retry; Rebuild index; Open verified page; Return to Today | Recovery announces list result and never fabricates a deletion. |
| `P-S3-ST17` | S3/ST17 | Open prior page; Start writing | All prior content remains accessible. |
| `P-S3-ST22` | S3/ST22 | Continue; Retry failed deletion | No false success toast; index follows page-record truth. |
| `P-S3-ST23` | S3/ST23 | Browse, open, retry, rebuild, or start writing | VoiceOver groups each page row and reports exceptional cached/unavailable status. |
| `P-S4-ST14` | S4/ST14 | Edit; Export; Delete; Back | System share cancellation and Back leave page unchanged. |
| `P-S4-ST21` | S4/ST21 | Cancel; Delete page | Cancel restores focus to Delete; confirm shows pending then ST22. |
| `P-S4-ST22` | S4/ST22 | Continue in Volume; Retry; Cancel | Page-record truth determines result; no false disappearance. |
| `P-S4-ST23` | S4/ST23 | Read, edit, export, delete, and Back | No prose truncation or gesture-only action. |
| `P-S5-ST18` | S5/ST18 | Continue to system request; Not now; Close | Not now exits and never triggers authorization. |
| `P-S5-ST19` | S5/ST19 | Change time; Disable; Close | Changed schedule confirmation includes actual time zone/local time. |
| `P-S5-ST20` | S5/ST20 | Open Settings; Continue without reminders; Close | On return, re-read and announce actual authorization; do not assume change. |
| `P-S5-ST23` | S5/ST23 | Understand status and complete every enable/change/disable/settings action | VoiceOver reads purpose, status/value, controls, privacy, then storage truth. |

## Transition map

| ID | From | Trigger | To | Source | Recovery |
| --- | --- | --- | --- | --- | --- |
| `TR001` | S1/ST1 | Open Today in first-use state. | S1/ST4 | ux-flow | Retain object identity and entered content; recovery nodes keep the prior context available. |
| `TR002` | S1/ST4 | Choose the available prompt or Blank page; Blank remains enabled while prompt loads or fails. | S2/ST5 | ux-flow | Retain object identity and entered content; recovery nodes keep the prior context available. |
| `TR003` | S2/ST5 | Enter prose in a new draft. | S2/ST6 | ux-flow | Retain object identity and entered content; recovery nodes keep the prior context available. |
| `TR004` | S2/ST5 | Enter prose in a new draft. | S2/ST21 | ux-flow | Retain object identity and entered content; recovery nodes keep the prior context available. |
| `TR005` | S2/ST6 | Atomically autosave draft changes locally and expose saving/saved truth. | S2/ST7 | ux-flow | Retain object identity and entered content; recovery nodes keep the prior context available. |
| `TR006` | S2/ST6 | Atomically autosave draft changes locally and expose saving/saved truth. | S2/ST11 | ux-flow | Retain object identity and entered content; recovery nodes keep the prior context available. |
| `TR007` | S2/ST7 | Choose Save page; create or reuse one stable page ID. | S2/ST11 | ux-flow | Retain object identity and entered content; recovery nodes keep the prior context available. |
| `TR008` | S2/ST7 | Choose Save page; create or reuse one stable page ID. | S2/ST10 | ux-flow | Retain object identity and entered content; recovery nodes keep the prior context available. |
| `TR009` | S2/ST11 | Show saved-page completion with excerpt, word count, and Saved on this iPhone status. | S3/ST16 | ux-flow | Retain object identity and entered content; recovery nodes keep the prior context available. |
| `TR010` | S2/ST21 | On exit with text, keep the autosaved draft or confirm discard; cancellation returns to editing. | S2/ST5 | ux-flow | Retain object identity and entered content; recovery nodes keep the prior context available. |
| `TR011` | S2/ST21 | On exit with text, keep the autosaved draft or confirm discard; cancellation returns to editing. | S3/ST16 | ux-flow | Retain object identity and entered content; recovery nodes keep the prior context available. |
| `TR012` | S2/ST10 | On page-save failure, retain text and offer Retry, Continue editing, and system export/copy. | S2/ST7 | ux-flow | Retain object identity and entered content; recovery nodes keep the prior context available. |
| `TR013` | S2/ST10 | On page-save failure, retain text and offer Retry, Continue editing, and system export/copy. | S2/ST5 | ux-flow | Retain object identity and entered content; recovery nodes keep the prior context available. |
| `TR014` | S2/ST10 | On page-save failure, retain text and offer Retry, Continue editing, and system export/copy. | S3/ST16 | ux-flow | Retain object identity and entered content; recovery nodes keep the prior context available. |
| `TR015` | S1/ST8 | Open Today and inspect for an unfinished draft. | S1/ST8 | ux-flow | Retain object identity and entered content; recovery nodes keep the prior context available. |
| `TR016` | S1/ST8 | If a draft exists, offer Resume and Start fresh; otherwise offer prompt and Blank page. | S2/ST8 | ux-flow | Retain object identity and entered content; recovery nodes keep the prior context available. |
| `TR017` | S1/ST8 | If a draft exists, offer Resume and Start fresh; otherwise offer prompt and Blank page. | S2/ST8 | ux-flow | Retain object identity and entered content; recovery nodes keep the prior context available. |
| `TR018` | S2/ST8 | Resume the same retained draft. | S2/ST6 | ux-flow | Retain object identity and entered content; recovery nodes keep the prior context available. |
| `TR019` | S2/ST8 | Start fresh; preserve the prior draft until explicit discard or later resolution. | S2/ST6 | ux-flow | Retain object identity and entered content; recovery nodes keep the prior context available. |
| `TR020` | S1/ST4 | Today or Editor detects unavailable prompt/network or failed persistence. | S2/ST5 | ux-flow | Retain object identity and entered content; recovery nodes keep the prior context available. |
| `TR021` | S1/ST4 | Today or Editor detects unavailable prompt/network or failed persistence. | S2/ST10 | ux-flow | Retain object identity and entered content; recovery nodes keep the prior context available. |
| `TR022` | S2/ST5 | Choose Blank page and continue fully local writing. | S2/ST10 | ux-flow | Retain object identity and entered content; recovery nodes keep the prior context available. |
| `TR023` | S2/ST10 | Name whether draft save, page save, or volume index failed and what remains safe. | S2/ST10 | ux-flow | Retain object identity and entered content; recovery nodes keep the prior context available. |
| `TR024` | S2/ST10 | Name whether draft save, page save, or volume index failed and what remains safe. | S2/ST10 | ux-flow | Retain object identity and entered content; recovery nodes keep the prior context available. |
| `TR025` | S2/ST10 | Retry the failed local operation using the same draft/page identity. | S2/ST10 | ux-flow | Retain object identity and entered content; recovery nodes keep the prior context available. |
| `TR026` | S2/ST10 | Retry the failed local operation using the same draft/page identity. | S2/ST10 | ux-flow | Retain object identity and entered content; recovery nodes keep the prior context available. |
| `TR027` | S2/ST10 | Continue editing or explicitly export/copy retained prose through the system sheet. | S2/ST10 | ux-flow | Retain object identity and entered content; recovery nodes keep the prior context available. |
| `TR028` | S2/ST10 | Continue editing or explicitly export/copy retained prose through the system sheet. | S2/ST10 | ux-flow | Retain object identity and entered content; recovery nodes keep the prior context available. |
| `TR029` | S3/ST15 | Open Volume; load local index while preserving cached rows when available. | S4/ST14 | ux-flow | Retain object identity and entered content; recovery nodes keep the prior context available. |
| `TR030` | S3/ST15 | Open Volume; load local index while preserving cached rows when available. | S3/ST15 | ux-flow | Retain object identity and entered content; recovery nodes keep the prior context available. |
| `TR031` | S4/ST14 | Open a page by stable page ID. | S4/ST14 | ux-flow | Retain object identity and entered content; recovery nodes keep the prior context available. |
| `TR032` | S4/ST14 | Choose Edit, Export, Delete, or Back. | S2/ST7 | ux-flow | Retain object identity and entered content; recovery nodes keep the prior context available. |
| `TR033` | S4/ST14 | Choose Edit, Export, Delete, or Back. | S4/ST14 | ux-flow | Retain object identity and entered content; recovery nodes keep the prior context available. |
| `TR034` | S4/ST14 | Choose Edit, Export, Delete, or Back. | S4/ST21 | ux-flow | Retain object identity and entered content; recovery nodes keep the prior context available. |
| `TR035` | S4/ST14 | Choose Edit, Export, Delete, or Back. | S3/ST14 | ux-flow | Retain object identity and entered content; recovery nodes keep the prior context available. |
| `TR036` | S2/ST7 | Edit through the editor and save back to the same page ID. | S3/ST14 | ux-flow | Retain object identity and entered content; recovery nodes keep the prior context available. |
| `TR037` | S4/ST14 | Open system share/export only after explicit action; cancel returns unchanged. | S3/ST14 | ux-flow | Retain object identity and entered content; recovery nodes keep the prior context available. |
| `TR038` | S4/ST21 | Show irreversible delete consequence and require confirmation. | S3/ST22 | ux-flow | Retain object identity and entered content; recovery nodes keep the prior context available. |
| `TR039` | S4/ST21 | Show irreversible delete consequence and require confirmation. | S4/ST14 | ux-flow | Retain object identity and entered content; recovery nodes keep the prior context available. |
| `TR040` | S3/ST22 | Delete the page, update the volume, and announce completion; failure leaves the page present. | S3/ST14 | ux-flow | Retain object identity and entered content; recovery nodes keep the prior context available. |
| `TR041` | S3/ST22 | Delete the page, update the volume, and announce completion; failure leaves the page present. | S4/ST14 | ux-flow | Retain object identity and entered content; recovery nodes keep the prior context available. |
| `TR042` | S3/ST15 | If indexing fails, show cached/source pages when possible and offer Rebuild index without implying page loss. | S3/ST15 | ux-flow | Retain object identity and entered content; recovery nodes keep the prior context available. |
| `TR043` | S3/ST15 | If indexing fails, show cached/source pages when possible and offer Rebuild index without implying page loss. | S3/ST14 | ux-flow | Retain object identity and entered content; recovery nodes keep the prior context available. |
| `TR044` | S5/ST20 | Offer reminder setup after completion or show current status in Settings. | S5/ST18 | ux-flow | Retain object identity and entered content; recovery nodes keep the prior context available. |
| `TR045` | S5/ST20 | Offer reminder setup after completion or show current status in Settings. | S1/ST20 | ux-flow | Retain object identity and entered content; recovery nodes keep the prior context available. |
| `TR046` | S5/ST18 | Writer chooses Not now or Continue after contextual privacy-safe explanation. | S5/ST18 | ux-flow | Retain object identity and entered content; recovery nodes keep the prior context available. |
| `TR047` | S5/ST18 | Writer chooses Not now or Continue after contextual privacy-safe explanation. | S1/ST20 | ux-flow | Retain object identity and entered content; recovery nodes keep the prior context available. |
| `TR048` | S5/ST18 | Request iOS notification authorization only after Continue. | S5/ST19 | ux-flow | Retain object identity and entered content; recovery nodes keep the prior context available. |
| `TR049` | S5/ST18 | Request iOS notification authorization only after Continue. | S5/ST20 | ux-flow | Retain object identity and entered content; recovery nodes keep the prior context available. |
| `TR050` | S5/ST19 | If allowed, choose a reminder time and schedule privacy-safe copy. | S1/ST20 | ux-flow | Retain object identity and entered content; recovery nodes keep the prior context available. |
| `TR051` | S5/ST20 | If denied, state that writing still works and offer Open Settings. | S5/ST20 | ux-flow | Retain object identity and entered content; recovery nodes keep the prior context available. |
| `TR052` | S5/ST20 | If denied, state that writing still works and offer Open Settings. | S1/ST20 | ux-flow | Retain object identity and entered content; recovery nodes keep the prior context available. |
| `TR053` | S5/ST20 | Open system Settings; on return, re-read permission without assuming change. | S5/ST19 | ux-flow | Retain object identity and entered content; recovery nodes keep the prior context available. |
| `TR054` | S5/ST20 | Open system Settings; on return, re-read permission without assuming change. | S5/ST20 | ux-flow | Retain object identity and entered content; recovery nodes keep the prior context available. |
| `TR055` | S1/ST17 | Open Today without a lapse gate or repair prompt. | S1/ST17 | ux-flow | Retain object identity and entered content; recovery nodes keep the prior context available. |
| `TR056` | S1/ST17 | Show Welcome back and preserve prior page count; rhythm uses neutral activity marks only. | S2/ST8 | ux-flow | Retain object identity and entered content; recovery nodes keep the prior context available. |
| `TR057` | S1/ST17 | Show Welcome back and preserve prior page count; rhythm uses neutral activity marks only. | S3/ST13 | ux-flow | Retain object identity and entered content; recovery nodes keep the prior context available. |
| `TR058` | S2/ST8 | Start or resume writing through the normal entry. | S1/ST8 | ux-flow | Retain object identity and entered content; recovery nodes keep the prior context available. |
| `TR059` | S3/ST13 | Open Volume to reread prior pages without reduced access. | S1/ST8 | ux-flow | Retain object identity and entered content; recovery nodes keep the prior context available. |
| `TR060` | S1/ST1 | Prompt and Blank page open S2 with distinct draft context. | S2/ST5 | ui-interaction | Back/cancel returns to the invoking context without losing content. |
| `TR061` | S1/ST1 | Stale reminder deep links land here with neutral inline fallback. | S1/ST17 | ui-interaction | Return to the invoking context without losing object identity or entered content. |
| `TR062` | S2/ST5 | Text edits atomically autosave under one stable draft/page ID. | S2/ST6 | ui-interaction | Return to the invoking context without losing object identity or entered content. |
| `TR063` | S2/ST5 | Save failure recovery can invoke system export without changing local state. | S2/ST10 | ui-interaction | Return to the invoking context without losing object identity or entered content. |
| `TR064` | S3/ST12 | Opening a row pushes S4 and restores Volume scroll on Back. | S4/ST14 | ui-interaction | Back/cancel returns to the invoking context without losing content. |
| `TR065` | S3/ST12 | Rebuild derives index from stable local page records. | S3/ST15 | ui-interaction | Return to the invoking context without losing object identity or entered content. |
| `TR066` | S3/ST12 | No hidden swipe is required for delete or export. | S3/ST22 | ui-interaction | Return to the invoking context without losing object identity or entered content. |
| `TR067` | S4/ST14 | Edit opens S2 with the same page ID. | S2/ST5 | ui-interaction | Back/cancel returns to the invoking context without losing content. |
| `TR068` | S4/ST14 | Export invokes the system sheet only after explicit selection. | S4/ST14 | ui-interaction | Return to the invoking context without losing object identity or entered content. |
| `TR069` | S4/ST14 | Delete always requires C13; system share cancellation returns here. | S4/ST21 | ui-interaction | Return to the invoking context without losing object identity or entered content. |
| `TR070` | S5/ST18 | Continue invokes iOS authorization once. | S5/ST18 | ui-interaction | Return to the invoking context without losing object identity or entered content. |
| `TR071` | S5/ST18 | Open Settings performs a system handoff; foreground refreshes permission. | S5/ST20 | ui-interaction | Return to the invoking context without losing object identity or entered content. |
| `TR072` | S5/ST18 | Time changes only schedule after authorization; Disable updates actual system schedule. | S5/ST19 | ui-interaction | Return to the invoking context without losing object identity or entered content. |

## Failure and recovery hooks

- `FH1` **Today: ST1**: inject `Show a calm empty-volume heading, C2, and no history/rhythm score.` → expect Opening either choice presents S2 immediately.
- `FH2` **Today: ST19**: inject `Secondary settings row reads the scheduled local time; it never competes with writing entry.` → expect Foreground refresh corrects stale permission/time truth.
- `FH3` **Editor: ST5**: inject `Empty C5 with insertion focus; Save disabled with accessible reason 'Write something to save'.` → expect Close returns directly because no content exists.
- `FH4` **Editor: ST9**: inject `C6 reads 'Offline. Drafts and pages still save on this iPhone.'; network-only prompt updates stop.` → expect Core editing and save behave normally.
- `FH5` **Editor: ST10**: inject `C10/C6 names the exact failed operation, keeps prose visible/editable, and uses warning text/symbol rather than blanking the screen.` → expect Retry uses stable ID; success creates one page and announces it.
- `FH6` **Editor: ST21**: inject `C13 names the retained draft and irreversible consequence; Cancel is safe and visible before destructive action.` → expect Cancel returns focus to Close; failure preserves content and says it remains.
- `FH7` **Editor: ST23**: inject `Prose reflows without truncation, canvas scrolls above keyboard, controls wrap/menu as needed, and motion becomes direct state change.` → expect VoiceOver order remains navigation, prompt context, prose, status; status does not interrupt typing.
- `FH8` **Volume: ST15**: inject `Keep confirmed C8 rows interactive; C6 says 'Updating the list…' without replacing content.` → expect Success quietly refreshes; failure becomes ST16.
- `FH9` **Volume: ST16**: inject `Keep verified rows when available; C10 says 'The page list may be incomplete. Your saved pages were not reported deleted.'` → expect Recovery announces list result and never fabricates a deletion.
- `FH10` **Volume: ST17**: inject `C9 shows neutral dates/counts; empty dates share the same treatment and no lapse banner appears.` → expect All prior content remains accessible.
- `FH11` **Volume: ST22**: inject `On success remove only the named row and announce 'Page deleted'; on failure keep it and show Retry.` → expect No false success toast; index follows page-record truth.
- `FH12` **Page Detail: ST14**: inject `Show full prose and local identity; C11 exposes Edit, Export, Delete with Delete visually separated.` → expect System share cancellation and Back leave page unchanged.

## Interaction coverage

| Interaction | Status | Target screens | Transition IDs |
| --- | --- | --- | --- |
| `S1-I1` Prompt and Blank page open S2 with distinct draft context. | `mapped` | S2 | TR060 |
| `S1-I2` Today and Volume preserve their navigation state. | `rule-only` | — | — |
| `S1-I3` Stale reminder deep links land here with neutral inline fallback. | `mapped` | — | TR061 |
| `S2-I1` Text edits atomically autosave under one stable draft/page ID. | `mapped` | — | TR062 |
| `S2-I2` Interactive dismissal is blocked or confirmed for non-empty content. | `rule-only` | — | — |
| `S2-I3` Save failure recovery can invoke system export without changing local state. | `mapped` | — | TR063 |
| `S2-I4` Optional elapsed time is secondary and never a score. | `rule-only` | — | — |
| `S3-I1` Opening a row pushes S4 and restores Volume scroll on Back. | `mapped` | S4 | TR064 |
| `S3-I2` Rebuild derives index from stable local page records. | `mapped` | — | TR065 |
| `S3-I3` No hidden swipe is required for delete or export. | `mapped` | — | TR066 |
| `S4-I1` Edit opens S2 with the same page ID. | `mapped` | S2 | TR067 |
| `S4-I2` Export invokes the system sheet only after explicit selection. | `mapped` | — | TR068 |
| `S4-I3` Delete always requires C13; system share cancellation returns here. | `mapped` | — | TR069 |
| `S5-I1` Continue invokes iOS authorization once. | `mapped` | — | TR070 |
| `S5-I2` Open Settings performs a system handoff; foreground refreshes permission. | `mapped` | — | TR071 |
| `S5-I3` Time changes only schedule after authorization; Disable updates actual system schedule. | `mapped` | — | TR072 |
