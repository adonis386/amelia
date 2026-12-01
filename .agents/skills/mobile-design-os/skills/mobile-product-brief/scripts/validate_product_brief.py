#!/usr/bin/env python3
"""Validate the stable contract for mobile-product-brief JSON outputs."""

import json
import re
import sys
from pathlib import Path


REQUIRED_TOP_LEVEL = {
    "schemaVersion",
    "meta",
    "sources",
    "problem",
    "audiences",
    "jobs",
    "valueProposition",
    "productMechanism",
    "scope",
    "constraints",
    "risksAndHypotheses",
    "success",
    "uxHandoff",
    "openDecisions",
}

REQUIRED_META = {"productName", "briefMode", "platform", "generatedAt", "confidence"}
REQUIRED_MECHANISM = {"entry", "activationMoment", "coreLoop", "accumulatedValue", "returnTriggers"}
REQUIRED_SCOPE = {"mvpCapabilities", "nonGoals", "laterIdeas"}
REQUIRED_SUCCESS = {"userOutcomes", "productSignals", "guardrails"}
REQUIRED_HANDOFF = {
    "primaryScenarios",
    "objects",
    "requiredStates",
    "deviceIntegrations",
    "platformNotes",
    "acceptanceSignals",
    "blockingQuestions",
}
CLAIM_STATUSES = {"fact", "assumption", "hypothesis", "decision"}
SOURCE_KINDS = {"user-stated", "document", "research", "prior-analysis", "other"}


def missing(obj, keys):
    return sorted(keys - set(obj)) if isinstance(obj, dict) else sorted(keys)


def walk_claims(value, label="$", source_ids=None, errors=None):
    if isinstance(value, dict):
        if "status" in value and value.get("status") not in CLAIM_STATUSES:
            errors.append(f"{label}.status must be fact, assumption, hypothesis, or decision")
        refs = value.get("sources")
        if isinstance(refs, list) and all(isinstance(ref, str) for ref in refs):
            for ref in refs:
                if ref not in source_ids:
                    errors.append(f"{label}.sources references unknown {ref}")
        for key, child in value.items():
            walk_claims(child, f"{label}.{key}", source_ids, errors)
    elif isinstance(value, list):
        for index, child in enumerate(value):
            walk_claims(child, f"{label}[{index}]", source_ids, errors)


def main():
    if len(sys.argv) != 2:
        print("Usage: validate_product_brief.py <product-brief.json>")
        return 2

    path = Path(sys.argv[1])
    errors = []
    warnings = []
    try:
        data = json.loads(path.read_text(encoding="utf-8"))
    except (OSError, json.JSONDecodeError) as exc:
        print(f"ERROR: {exc}")
        return 1

    for key in missing(data, REQUIRED_TOP_LEVEL):
        errors.append(f"$ missing required key: {key}")
    if data.get("schemaVersion") != "0.1.0":
        errors.append("$.schemaVersion must equal 0.1.0")

    checks = [
        ("$.meta", data.get("meta"), REQUIRED_META),
        ("$.productMechanism", data.get("productMechanism"), REQUIRED_MECHANISM),
        ("$.scope", data.get("scope"), REQUIRED_SCOPE),
        ("$.success", data.get("success"), REQUIRED_SUCCESS),
        ("$.uxHandoff", data.get("uxHandoff"), REQUIRED_HANDOFF),
    ]
    for label, value, keys in checks:
        if not isinstance(value, dict):
            errors.append(f"{label} must be an object")
            continue
        for key in missing(value, keys):
            errors.append(f"{label} missing required key: {key}")

    meta = data.get("meta", {})
    if meta.get("briefMode") not in {"create", "refine", "feature"}:
        errors.append("$.meta.briefMode must be create, refine, or feature")
    if meta.get("platform") not in {"ios", "android", "cross-platform", "unknown"}:
        errors.append("$.meta.platform has an invalid value")
    if meta.get("confidence") not in {"high", "medium", "low", "unknown"}:
        errors.append("$.meta.confidence has an invalid value")

    sources = data.get("sources")
    if not isinstance(sources, list):
        errors.append("$.sources must be an array")
    elif not sources:
        warnings.append("$.sources has no source records; suitable only as an empty template")
    else:
        seen = set()
        for index, source in enumerate(sources):
            label = f"$.sources[{index}]"
            if not isinstance(source, dict):
                errors.append(f"{label} must be an object")
                continue
            for key in ("id", "kind", "source", "capturedAt", "notes"):
                if key not in source:
                    errors.append(f"{label} missing required key: {key}")
            source_id = source.get("id")
            if not isinstance(source_id, str) or not re.fullmatch(r"S\d+", source_id):
                errors.append(f"{label}.id must match S\\d+")
            if source_id in seen:
                errors.append(f"{label}.id duplicates {source_id}")
            seen.add(source_id)
            if source.get("kind") not in SOURCE_KINDS:
                errors.append(f"{label}.kind has an invalid value")

        walk_claims(data, source_ids=seen, errors=errors)

    for label, value in (
        ("$.audiences", data.get("audiences")),
        ("$.jobs", data.get("jobs")),
        ("$.constraints", data.get("constraints")),
        ("$.risksAndHypotheses", data.get("risksAndHypotheses")),
        ("$.openDecisions", data.get("openDecisions")),
    ):
        if not isinstance(value, list):
            errors.append(f"{label} must be an array")

    mechanism = data.get("productMechanism", {})
    for field in ("entry", "activationMoment", "accumulatedValue"):
        if not isinstance(mechanism.get(field), str) or not mechanism.get(field).strip():
            errors.append(f"$.productMechanism.{field} must be a non-empty string")
    for field in ("coreLoop", "returnTriggers"):
        if not isinstance(mechanism.get(field), list) or not mechanism.get(field):
            errors.append(f"$.productMechanism.{field} must be a non-empty array")

    for label, obj, fields in (
        ("$.scope", data.get("scope", {}), REQUIRED_SCOPE),
        ("$.success", data.get("success", {}), REQUIRED_SUCCESS),
        ("$.uxHandoff", data.get("uxHandoff", {}), REQUIRED_HANDOFF),
    ):
        if isinstance(obj, dict):
            for field in fields:
                if not isinstance(obj.get(field), list):
                    errors.append(f"{label}.{field} must be an array")

    risk_fields = {"statement", "status", "whyItMatters", "validation", "decisionInformed"}
    for index, item in enumerate(data.get("risksAndHypotheses", []) if isinstance(data.get("risksAndHypotheses"), list) else []):
        label = f"$.risksAndHypotheses[{index}]"
        if not isinstance(item, dict):
            errors.append(f"{label} must be an object")
            continue
        for field in sorted(risk_fields - set(item)):
            errors.append(f"{label} missing required key: {field}")

    for message in errors:
        print(f"ERROR: {message}")
    for message in warnings:
        print(f"WARNING: {message}")
    if errors:
        print(f"FAIL: {len(errors)} error(s), {len(warnings)} warning(s)")
        return 1
    print(f"PASS: 0 errors, {len(warnings)} warning(s)")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
