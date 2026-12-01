#!/usr/bin/env python3
"""Validate analyze-mobile-ui Design DNA JSON without third-party packages."""

from __future__ import annotations

import argparse
import json
import re
import sys
from pathlib import Path
from typing import Any


SCHEMA_VERSION = "0.1.0"
CONFIDENCE_LEVELS = {"high", "medium", "low", "unknown"}
ANALYSIS_MODES = {"analyze", "adapt", "analyze-and-adapt"}
PLATFORMS = {"ios", "android", "cross-platform", "unknown"}
ADAPTATION_CLASSES = {"transfer", "transform", "reject"}
TOKEN_ORIGINS = {"observed", "estimated", "specified"}
EVIDENCE_ID = re.compile(r"^E[1-9][0-9]*$")

ROOT_TYPES = {
    "meta": dict,
    "evidence": list,
    "productMechanics": dict,
    "ux": dict,
    "visual": dict,
    "adaptation": list,
    "confidence": dict,
}

PRODUCT_ARRAYS = {
    "coreLoop",
    "returnLoop",
    "emotionalDrivers",
    "growthMechanisms",
    "ethicalRisks",
}

UX_ARRAYS = {
    "primaryActions",
    "feedbackPatterns",
    "states",
    "deviceIntegrations",
    "platformPatterns",
}

VISUAL_ARRAYS = {
    "characteristics",
    "colorTokens",
    "typography",
    "spacingAndLayout",
    "shapeAndElevation",
    "imageryAndIcons",
    "components",
    "motion",
    "contentVoice",
}


def add_error(errors: list[str], path: str, message: str) -> None:
    errors.append(f"{path}: {message}")


def require_keys(
    value: dict[str, Any],
    keys: set[str],
    path: str,
    errors: list[str],
) -> None:
    for key in sorted(keys - value.keys()):
        add_error(errors, path, f"missing required key '{key}'")


def validate_array_fields(
    value: dict[str, Any],
    keys: set[str],
    path: str,
    errors: list[str],
) -> None:
    require_keys(value, keys, path, errors)
    for key in sorted(keys & value.keys()):
        if not isinstance(value[key], list):
            add_error(errors, f"{path}.{key}", "must be an array")


def collect_evidence_references(value: Any, path: str = "$") -> list[tuple[str, str]]:
    references: list[tuple[str, str]] = []
    if isinstance(value, dict):
        for key, child in value.items():
            child_path = f"{path}.{key}"
            if key == "evidence" and path != "$" and isinstance(child, list):
                for index, item in enumerate(child):
                    if isinstance(item, str):
                        references.append((f"{child_path}[{index}]", item))
            references.extend(collect_evidence_references(child, child_path))
    elif isinstance(value, list):
        for index, child in enumerate(value):
            references.extend(collect_evidence_references(child, f"{path}[{index}]"))
    return references


def validate_tokens(value: Any, path: str, errors: list[str], warnings: list[str]) -> None:
    if isinstance(value, dict):
        if "role" in value and "value" in value:
            origin = value.get("origin")
            if origin not in TOKEN_ORIGINS:
                add_error(errors, path, f"token must declare origin in {sorted(TOKEN_ORIGINS)}")
            confidence = value.get("confidence")
            if confidence not in CONFIDENCE_LEVELS:
                add_error(errors, path, "token must declare a valid confidence level")
            if not isinstance(value.get("estimated"), bool):
                add_error(errors, path, "token must declare boolean 'estimated'")
            elif origin == "estimated" and value.get("estimated") is not True:
                add_error(errors, path, "origin 'estimated' requires estimated: true")
            elif origin in {"observed", "specified"} and value.get("estimated") is not False:
                add_error(errors, path, f"origin '{origin}' requires estimated: false")
            evidence = value.get("evidence")
            if not isinstance(evidence, list):
                add_error(errors, path, "token must declare an evidence array")
            elif not evidence:
                warnings.append(f"{path}: token has no evidence references")
        for key, child in value.items():
            validate_tokens(child, f"{path}.{key}", errors, warnings)
    elif isinstance(value, list):
        for index, child in enumerate(value):
            validate_tokens(child, f"{path}[{index}]", errors, warnings)


def validate_document(document: Any) -> tuple[list[str], list[str]]:
    errors: list[str] = []
    warnings: list[str] = []

    if not isinstance(document, dict):
        return (["$: root value must be an object"], warnings)

    if document.get("schemaVersion") != SCHEMA_VERSION:
        add_error(errors, "$.schemaVersion", f"must equal '{SCHEMA_VERSION}'")

    for key, expected_type in ROOT_TYPES.items():
        if key not in document:
            add_error(errors, "$", f"missing required key '{key}'")
        elif not isinstance(document[key], expected_type):
            add_error(errors, f"$.{key}", f"must be {expected_type.__name__}")

    meta = document.get("meta")
    if isinstance(meta, dict):
        require_keys(
            meta,
            {"referenceProduct", "analysisMode", "targetProduct", "platform", "generatedAt"},
            "$.meta",
            errors,
        )
        if meta.get("analysisMode") not in ANALYSIS_MODES:
            add_error(errors, "$.meta.analysisMode", f"must be one of {sorted(ANALYSIS_MODES)}")
        if meta.get("platform") not in PLATFORMS:
            add_error(errors, "$.meta.platform", f"must be one of {sorted(PLATFORMS)}")

    evidence_ids: set[str] = set()
    evidence = document.get("evidence")
    if isinstance(evidence, list):
        for index, item in enumerate(evidence):
            path = f"$.evidence[{index}]"
            if not isinstance(item, dict):
                add_error(errors, path, "must be an object")
                continue
            require_keys(item, {"id", "kind", "source", "screen", "platform", "capturedAt", "notes"}, path, errors)
            evidence_id = item.get("id")
            if not isinstance(evidence_id, str) or not EVIDENCE_ID.match(evidence_id):
                add_error(errors, f"{path}.id", "must match E1, E2, ...")
            elif evidence_id in evidence_ids:
                add_error(errors, f"{path}.id", "must be unique")
            else:
                evidence_ids.add(evidence_id)

    product = document.get("productMechanics")
    if isinstance(product, dict):
        require_keys(product, {"coreValue", "jobToBeDone", "activationMoment"}, "$.productMechanics", errors)
        validate_array_fields(product, PRODUCT_ARRAYS, "$.productMechanics", errors)

    ux = document.get("ux")
    if isinstance(ux, dict):
        require_keys(ux, {"navigation"}, "$.ux", errors)
        validate_array_fields(ux, UX_ARRAYS, "$.ux", errors)

    visual = document.get("visual")
    if isinstance(visual, dict):
        validate_array_fields(visual, VISUAL_ARRAYS, "$.visual", errors)

    adaptation = document.get("adaptation")
    if isinstance(adaptation, list):
        for index, item in enumerate(adaptation):
            path = f"$.adaptation[{index}]"
            if not isinstance(item, dict):
                add_error(errors, path, "must be an object")
                continue
            require_keys(
                item,
                {"classification", "sourcePrinciple", "targetDecision", "rationale", "difference", "evidence"},
                path,
                errors,
            )
            if item.get("classification") not in ADAPTATION_CLASSES:
                add_error(errors, f"{path}.classification", f"must be one of {sorted(ADAPTATION_CLASSES)}")

    confidence = document.get("confidence")
    if isinstance(confidence, dict):
        require_keys(confidence, {"overall", "coverageGaps", "unansweredQuestions"}, "$.confidence", errors)
        if confidence.get("overall") not in CONFIDENCE_LEVELS:
            add_error(errors, "$.confidence.overall", f"must be one of {sorted(CONFIDENCE_LEVELS)}")
        for key in ("coverageGaps", "unansweredQuestions"):
            if key in confidence and not isinstance(confidence[key], list):
                add_error(errors, f"$.confidence.{key}", "must be an array")

    for path, reference in collect_evidence_references(document):
        if reference not in evidence_ids:
            add_error(errors, path, f"references unknown evidence ID '{reference}'")

    validate_tokens(document.get("visual"), "$.visual", errors, warnings)

    if not evidence_ids:
        warnings.append("$.evidence: no evidence records; suitable only as an empty template")
    if isinstance(adaptation, list) and meta and meta.get("analysisMode") in {"adapt", "analyze-and-adapt"} and not adaptation:
        warnings.append("$.adaptation: adaptation mode has no decisions")

    return errors, warnings


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("json_file", type=Path, help="Path to design-dna.json")
    args = parser.parse_args()

    try:
        document = json.loads(args.json_file.read_text(encoding="utf-8"))
    except FileNotFoundError:
        print(f"ERROR: file not found: {args.json_file}", file=sys.stderr)
        return 2
    except json.JSONDecodeError as exc:
        print(f"ERROR: invalid JSON at line {exc.lineno}, column {exc.colno}: {exc.msg}", file=sys.stderr)
        return 2

    errors, warnings = validate_document(document)
    for warning in warnings:
        print(f"WARNING: {warning}")
    for error in errors:
        print(f"ERROR: {error}", file=sys.stderr)

    if errors:
        print(f"FAIL: {len(errors)} error(s), {len(warnings)} warning(s)", file=sys.stderr)
        return 1

    print(f"PASS: 0 errors, {len(warnings)} warning(s)")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
