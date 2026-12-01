# Mobile design-to-code handoff schema

Use schema version `0.1.0`.

The `meta.framework` default is `Flutter` and `meta.frameworkVersion` should be `project-pinned` until the project pins a concrete SDK version. Record `meta.frameworkSelectionSource` as `project-default` when the user did not name a stack, or `user-specified` when they did. A non-Flutter handoff is valid only when the user explicitly selected that stack.

`tokenBindings[]` require `designTokenId`, `codeToken`, `filePath`, `status`, and `notes`. `componentBindings[]` require `designComponentId`, `codeComponent`, `filePath`, `propsAndStates`, `accessibility`, `platformVariants`, and `status`. `screenBindings[]` require `sourceScreenId`, `routeOrView`, `stateMappings`, `actions`, `dataBoundary`, `recovery`, and `acceptanceSignals`.

`platformMappings[]` require `id`, `capability`, `platform`, `implementation`, `fallback`, and `verification`. `testMatrix[]` require `id`, `category`, `case`, `expected`, `status`, and `evidence`; status is `planned`, `pass`, `fail`, or `not-tested`, and `pass`/`fail` require evidence while planned/not-tested may leave it empty.

Keep `handoffMode` as `plan`, `scaffold`, or `review`. A `review` handoff must include implementation evidence; a plan must not claim a build or runtime pass.
