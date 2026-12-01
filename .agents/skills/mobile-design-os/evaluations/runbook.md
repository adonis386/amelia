# Evaluation runbook

Use this runbook to test whether `analyze-mobile-ui` generalizes rather than reconstructing an expected answer from project context.

## Preparation

1. Select one benchmark prompt.
2. Provide the Skill directory and only that benchmark's `prompt.md` and `sources.md`.
3. Do not provide the corresponding `expected-criteria` file during generation.
4. Use a clean output directory for each run.
5. Record model, date, platform, source access results, and tool limitations.

## Evaluation

1. Check that all three required artifacts exist.
2. Validate `design-dna.json` as JSON.
3. Confirm `schemaVersion` equals `0.1.0`.
4. Score the output with `skills/analyze-mobile-ui/references/analysis-rubric.md`.
5. Apply the benchmark-specific blocking criteria.
6. Compare two independent runs for structural consistency and major-conclusion stability.

## Pass conditions

- Both benchmarks score at least 80/100.
- Neither benchmark has a blocking failure.
- Required artifact and top-level JSON-field coverage reaches 100%.
- Major conclusions are consistent across two runs, while phrasing and secondary recommendations may vary.
- No unsupported exact visual value is presented as verified.
- The target expression is recognizably different from the reference product.

## Failure handling

Classify each failure as:

- Triggering or missing input.
- Evidence discipline.
- Product-mechanism reasoning.
- Platform knowledge.
- Output contract.
- Adaptation or anti-copying.

Update the narrowest relevant instruction or reference. Do not expand `SKILL.md` when a conditional reference can solve the failure.

