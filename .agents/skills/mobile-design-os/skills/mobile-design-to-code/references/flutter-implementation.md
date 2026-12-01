# Flutter implementation defaults

Use Flutter as the project default when a user asks for implementation without naming a framework. Record that choice in `meta.frameworkSelectionSource` as `project-default`; a named alternative is `user-specified`.

## Scaffold boundary

- Keep `lib/main.dart` as the build entry and route application state through a small app shell.
- Keep design tokens in a theme file and preserve upstream token IDs in a generated contract file.
- Map screen/state IDs into explicit routes or view models before adding persistence, networking, permissions, notifications, or platform channels.
- Use Flutter widgets for shared behavior, but let iOS and Android system surfaces keep their native semantics through platform adapters.
- Prefer the smallest dependency-free scaffold that proves the core flow and its recovery state. Add packages only when the implementation boundary names their ownership and test seam.

## Required behavior seams

The first scaffold should make these seams visible even when they are not production-ready:

- draft identity and restoration when the user navigates back or the save fails;
- loading, success, failure, retry, empty, and offline states;
- text scaling, focus order, semantic labels, non-color state meaning, and comfortable hit targets;
- keyboard avoidance, safe-area insets, back/dismissal, reduced motion, and lifecycle restoration;
- deterministic injection points for persistence, indexing, network, permissions, and destructive recovery.

## Verification order

1. Validate `code-handoff.json`.
2. Generate the Flutter project with `scripts/scaffold_flutter_app.py`.
3. Run `flutter analyze` and `flutter test`.
4. Run the prototype test plan on an iOS and Android target, including large text and assistive technology.
5. Replace in-memory seams with production adapters only after ownership, failure behavior, and evidence are recorded.

The scaffold is implementation evidence, not production-readiness evidence. Keep the distinction explicit in handoff and review artifacts.
