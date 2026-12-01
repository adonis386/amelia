#!/usr/bin/env python3
import argparse
import json
import sys
from pathlib import Path


STAGES = [
    ("product-brief", "mobile-product-brief"),
    ("reference-research", "mobile-reference-research"),
    ("design-dna", "analyze-mobile-ui"),
    ("ux-architecture", "mobile-ux-architect"),
    ("wireframe", "mobile-wireframe"),
    ("ui-design", "mobile-ui-design"),
    ("design-system", "mobile-design-system"),
    ("prototype", "mobile-prototype"),
    ("platform-guidelines", "mobile-platform-guidelines"),
    ("design-review", "mobile-design-review"),
    ("code-handoff", "mobile-design-to-code"),
]
STATUSES = {"pending", "in-progress", "awaiting-user", "blocked", "complete", "not-required"}
VALIDATION_STATUSES = {"not-run", "pass", "fail", "blocked"}


def require(condition, message, errors):
    if not condition:
        errors.append(message)


def validate(data, root):
    errors = []
    require(data.get("schemaVersion") == "0.1.0", "schemaVersion must be 0.1.0", errors)
    for key in ("runId", "productName", "requestedOutcome", "platform", "runStatus", "nextAction"):
        require(isinstance(data.get(key), str) and data[key].strip(), f"{key} must be a non-empty string", errors)

    stages = data.get("stages")
    require(isinstance(stages, list), "stages must be an array", errors)
    if not isinstance(stages, list):
        return errors
    require(len(stages) == len(STAGES), f"stages must contain exactly {len(STAGES)} entries", errors)

    in_progress = 0
    unresolved_required = False
    for index, expected in enumerate(STAGES):
        if index >= len(stages) or not isinstance(stages[index], dict):
            errors.append(f"stage {index + 1} is missing or invalid")
            continue
        stage = stages[index]
        stage_id, skill_name = expected
        prefix = f"stages[{index}]"
        require(stage.get("id") == stage_id, f"{prefix}.id must be {stage_id}", errors)
        require(stage.get("skill") == skill_name, f"{prefix}.skill must be {skill_name}", errors)
        status = stage.get("status")
        require(status in STATUSES, f"{prefix}.status is invalid", errors)
        in_progress += status == "in-progress"
        require(isinstance(stage.get("inputs"), list), f"{prefix}.inputs must be an array", errors)
        outputs = stage.get("outputs")
        require(isinstance(outputs, list), f"{prefix}.outputs must be an array", errors)
        validation = stage.get("validation")
        require(isinstance(validation, dict), f"{prefix}.validation must be an object", errors)
        validation_status = validation.get("status") if isinstance(validation, dict) else None
        require(validation_status in VALIDATION_STATUSES, f"{prefix}.validation.status is invalid", errors)

        if status == "complete":
            require(bool(outputs), f"{prefix} is complete but has no outputs", errors)
            require(validation_status == "pass", f"{prefix} is complete but validation did not pass", errors)
            if root and isinstance(outputs, list):
                for output in outputs:
                    require(isinstance(output, str) and output.strip(), f"{prefix} has an invalid output path", errors)
                    if isinstance(output, str) and output.strip():
                        require((root / output).exists(), f"{prefix} output does not exist: {output}", errors)
            require(not unresolved_required, f"{prefix} is complete while an earlier required stage is unresolved", errors)
        elif status == "not-required":
            require(isinstance(stage.get("notes"), str) and stage["notes"].strip(), f"{prefix} is not-required but has no reason", errors)
        else:
            unresolved_required = True
            if status in {"awaiting-user", "blocked"}:
                require(isinstance(stage.get("notes"), str) and stage["notes"].strip(), f"{prefix} must explain what is needed", errors)

    require(in_progress <= 1, "at most one stage may be in-progress", errors)
    require(isinstance(data.get("decisions"), list), "decisions must be an array", errors)
    require(isinstance(data.get("openRisks"), list), "openRisks must be an array", errors)
    return errors


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("manifest")
    parser.add_argument("--root")
    args = parser.parse_args()
    path = Path(args.manifest)
    try:
        data = json.loads(path.read_text(encoding="utf-8"))
    except (OSError, json.JSONDecodeError) as exc:
        print(f"FAIL: {exc}")
        return 1
    errors = validate(data, Path(args.root).resolve() if args.root else None)
    if errors:
        for error in errors:
            print(f"ERROR: {error}")
        print(f"FAIL: {len(errors)} error(s)")
        return 1
    print(f"PASS: {path}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
