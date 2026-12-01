#!/usr/bin/env python3
"""Validate the lightweight cross-product evaluation case catalog."""

import json
import re
import sys
from pathlib import Path


TOP = {"schemaVersion", "generatedAt", "purpose", "executionPolicy", "cases"}
CASE_FIELDS = {
    "id", "name", "productType", "reference", "targetBrief", "skillsUnderTest",
    "platform", "requiredStressors", "blockingFailures", "expectedArtifacts", "executionStatus",
}
REFERENCE_FIELDS = {"product", "officialUrl", "capturedAt", "selectionSignal", "boundary"}
SKILLS = {"analyze-mobile-ui", "mobile-product-brief", "mobile-ux-architect", "mobile-ui-design", "mobile-design-review"}
PLATFORMS = {"ios", "android", "cross-platform", "unknown"}
STATUSES = {"not-run", "author-smoke", "independent-pass", "independent-fail"}
SKILL_ARTIFACTS = {
    "analyze-mobile-ui": "design-dna.json",
    "mobile-product-brief": "product-brief.json",
    "mobile-ux-architect": "ux-architecture.json",
    "mobile-ui-design": "ui-design.json",
    "mobile-design-review": "review.json",
}


def main():
    if len(sys.argv) != 2:
        print("Usage: validate_evaluation_cases.py <lightweight-cases.json>")
        return 2
    try:
        data = json.loads(Path(sys.argv[1]).read_text(encoding="utf-8"))
    except (OSError, json.JSONDecodeError) as exc:
        print(f"ERROR: {exc}")
        return 1

    errors = []
    for key in sorted(TOP - set(data)):
        errors.append(f"$ missing {key}")
    if data.get("schemaVersion") != "0.1.0":
        errors.append("$.schemaVersion must equal 0.1.0")
    cases = data.get("cases")
    if not isinstance(cases, list):
        errors.append("$.cases must be an array")
        cases = []
    if len(cases) < 5:
        errors.append("$.cases must contain at least five cases")

    ids, product_types = set(), set()
    for index, case in enumerate(cases):
        label = f"$.cases[{index}]"
        if not isinstance(case, dict):
            errors.append(f"{label} must be an object")
            continue
        for field in sorted(CASE_FIELDS - set(case)):
            errors.append(f"{label} missing {field}")
        case_id = case.get("id")
        if not isinstance(case_id, str) or not re.fullmatch(r"EC\d+", case_id):
            errors.append(f"{label}.id must match EC\\d+")
        elif case_id in ids:
            errors.append(f"{label}.id duplicates {case_id}")
        ids.add(case_id)
        product_type = case.get("productType")
        if product_type in product_types:
            errors.append(f"{label}.productType duplicates {product_type}")
        product_types.add(product_type)

        reference = case.get("reference")
        if not isinstance(reference, dict):
            errors.append(f"{label}.reference must be an object")
        else:
            for field in sorted(REFERENCE_FIELDS - set(reference)):
                errors.append(f"{label}.reference missing {field}")
            if not str(reference.get("officialUrl", "")).startswith("https://apps.apple.com/"):
                errors.append(f"{label}.reference.officialUrl must be an Apple App Store URL")

        if case.get("platform") not in PLATFORMS:
            errors.append(f"{label}.platform invalid")
        if case.get("executionStatus") not in STATUSES:
            errors.append(f"{label}.executionStatus invalid")
        for field, minimum in (("skillsUnderTest", 1), ("requiredStressors", 5), ("blockingFailures", 4), ("expectedArtifacts", 1)):
            value = case.get(field)
            if not isinstance(value, list) or len(value) < minimum:
                errors.append(f"{label}.{field} must contain at least {minimum} item(s)")
        for skill in case.get("skillsUnderTest", []) if isinstance(case.get("skillsUnderTest"), list) else []:
            if skill not in SKILLS:
                errors.append(f"{label}.skillsUnderTest references unknown {skill}")
        selected_skills = set(case.get("skillsUnderTest", [])) if isinstance(case.get("skillsUnderTest"), list) else set()
        expected_artifacts = set(case.get("expectedArtifacts", [])) if isinstance(case.get("expectedArtifacts"), list) else set()
        for skill in selected_skills & set(SKILL_ARTIFACTS):
            artifact = SKILL_ARTIFACTS[skill]
            if artifact not in expected_artifacts:
                errors.append(f"{label}.expectedArtifacts missing {artifact} required by {skill}")
        if "mobile-ui-design" in selected_skills and "analyze-mobile-ui" not in selected_skills:
            errors.append(f"{label}.skillsUnderTest must include analyze-mobile-ui when a reference-driven UI case tests mobile-ui-design")
        if "mobile-ui-design" in selected_skills and "mobile-ux-architect" not in selected_skills:
            errors.append(f"{label}.skillsUnderTest must include mobile-ux-architect when testing mobile-ui-design")
        if "mobile-design-review" in selected_skills and not {"mobile-product-brief", "mobile-ux-architect", "mobile-ui-design"}.issubset(selected_skills):
            errors.append(f"{label}.skillsUnderTest must include the full downstream package when testing mobile-design-review")
        if not isinstance(case.get("targetBrief"), str) or len(case.get("targetBrief", "")) < 120:
            errors.append(f"{label}.targetBrief is too short to be designable")

    for message in errors:
        print(f"ERROR: {message}")
    if errors:
        print(f"FAIL: {len(errors)} error(s)")
        return 1
    print(f"PASS: {len(cases)} cases, {len(product_types)} unique product types, 0 errors")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
