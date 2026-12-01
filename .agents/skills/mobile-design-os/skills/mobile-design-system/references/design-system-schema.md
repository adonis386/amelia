# Mobile design system schema

Use schema version `0.1.0`.

When the source UI contains a visual exploration, `visualLock` is required with `status: locked`, `directionId`, `selectionSource`, `styleFamily`, `referenceIds`, `themeVariant`, `themeTokens`, and `fallbackPolicy`. It must match the chosen direction and carry the exact semantic theme tokens used by the renderer.

`tokens[]` require `id`, `layer` (`primitive`, `semantic`, or `component`), `role`, `value`, `valueType`, `origin` (`inherited`, `specified`, or `estimated`), `sourcePath`, `confidence`, and `usage`. `components[]` require `id`, `name`, `purpose`, `anatomy`, `variants`, `states`, `tokenIds`, `contentRules`, `accessibility`, and `platformVariants`.

`themes[]` require `id`, `name`, `mode`, and `tokenOverrides`. `platformVariants[]` require `id`, `platform`, `area`, `behavior`, and `verification`. `coverage[]` require `screenId`, `tokenIds`, `componentIds`, and `acceptanceSignals`.

Use semantic names for roles. A component may only reference known token IDs. A `specified` or `estimated` value must not claim a reference measurement in its `sourcePath` or usage text.
