# Mobile component-system rules

## Token layers

Use three layers when complexity justifies them:

```text
primitive → semantic → component
```

- Primitive: raw color, size, font, radius, or duration value.
- Semantic: purpose such as `surface-primary`, `text-critical`, or `space-section`.
- Component: local role such as `status-card-expired-border`.

Small systems may omit explicit primitives, but screens should consume semantic or component roles rather than unrelated raw values.

Every token records `origin`, `sourcePath`, `confidence`, and notes. A deliberate target value is `specified`, never `observed` merely because a reference inspired the principle.

## Component boundary

Create a reusable component when at least one is true:

- Anatomy and behavior repeat.
- State logic is nontrivial and must remain consistent.
- Accessibility semantics require centralized behavior.
- Platform variants share one product meaning.

Keep one-off layout composition in the screen spec.

## Component contract

Define:

- Purpose and non-purpose.
- Required/optional anatomy.
- Variants, sizes, and content constraints.
- Default, pressed, focused, selected, disabled, loading, success, warning, failure, stale, and expired states as applicable.
- Touch/keyboard/screen-reader behavior.
- Token dependencies and platform variants.

Avoid “universal card” components that combine unrelated content and actions. Prefer semantic names tied to user meaning.

## Accessibility contract

For interactive components specify accessible name, value, state, hint only when useful, reading order, action, target size, focus behavior, and nonvisual feedback. Text and icon meaning must survive color removal and motion reduction.
