#!/usr/bin/env python3
"""Validate a Mobile Design OS reference-research artifact."""

import json
import sys
from pathlib import Path


REQUIRED = {"schemaVersion", "meta", "sources", "comparisons", "decisions", "coverage", "shortlist", "openQuestions", "confidence"}
SOURCE_KINDS = {"native-mobile", "platform-surface", "graphic-tradition", "physical-world", "motion-sensory"}
DECISION_TYPES = {"transfer", "transform", "reject"}
CONFIDENCE = {"high", "medium", "low", "unknown"}


def non_empty(value):
    return isinstance(value, str) and bool(value.strip())


def main():
    if len(sys.argv) != 2:
        print("Usage: validate_reference_research.py <reference-research.json>")
        return 2
    path = Path(sys.argv[1])
    errors = []
    try:
        data = json.loads(path.read_text(encoding="utf-8"))
    except (OSError, json.JSONDecodeError) as exc:
        print(f"ERROR: {exc}")
        return 1
    if not isinstance(data, dict):
        print("ERROR: root must be an object")
        return 1
    for key in sorted(REQUIRED - set(data)):
        errors.append(f"missing top-level key: {key}")
    if data.get("schemaVersion") != "0.1.0":
        errors.append("schemaVersion must equal 0.1.0")
    meta = data.get("meta", {})
    for key in ("productName", "platform", "researchMode", "question", "accessedAt"):
        if not non_empty(meta.get(key)):
            errors.append(f"meta.{key} must be non-empty")
    sources = data.get("sources", [])
    if not isinstance(sources, list) or len(sources) < 3:
        errors.append("sources must contain at least 3 records")
        sources = sources if isinstance(sources, list) else []
    source_ids = []
    for index, source in enumerate(sources):
        if not isinstance(source, dict):
            errors.append(f"sources[{index}] must be an object")
            continue
        for key in ("id", "name", "source", "platform", "evidenceStatus", "accessedAt", "limitations"):
            if not non_empty(source.get(key)):
                errors.append(f"sources[{index}].{key} must be non-empty")
        if source.get("kind") not in SOURCE_KINDS:
            errors.append(f"sources[{index}].kind is invalid")
        source_ids.append(source.get("id"))
    if len(source_ids) != len(set(source_ids)):
        errors.append("source IDs must be unique")
    native_count = sum(source.get("kind") in {"native-mobile", "platform-surface"} for source in sources if isinstance(source, dict))
    if sources and native_count / len(sources) < 0.6:
        errors.append("at least 60% of sources must be native-mobile or platform-surface")
    if not any(source.get("kind") == "native-mobile" for source in sources if isinstance(source, dict)):
        errors.append("at least one native-mobile source is required")
    known = set(source_ids)
    for group in ("comparisons", "decisions"):
        records = data.get(group, [])
        if not isinstance(records, list) or not records:
            errors.append(f"{group} must contain at least one record")
            continue
        ids = []
        for index, record in enumerate(records):
            if not isinstance(record, dict):
                errors.append(f"{group}[{index}] must be an object")
                continue
            ids.append(record.get("id"))
            if not non_empty(record.get("id")):
                errors.append(f"{group}[{index}].id must be non-empty")
            refs = record.get("sourceIds")
            if not isinstance(refs, list) or not refs or any(ref not in known for ref in refs):
                errors.append(f"{group}[{index}].sourceIds must reference known source IDs")
            required = ("productMechanic", "taskPattern", "nativeBehavior", "visualGrammar", "borrow", "avoid", "targetDecision", "confidence") if group == "comparisons" else ("decision", "type", "targetApplication", "rationale", "confidence")
            for key in required:
                if not non_empty(record.get(key)):
                    errors.append(f"{group}[{index}].{key} must be non-empty")
            if group == "decisions" and record.get("type") not in DECISION_TYPES:
                errors.append(f"decisions[{index}].type is invalid")
            if record.get("confidence") not in CONFIDENCE:
                errors.append(f"{group}[{index}].confidence is invalid")
        if len(ids) != len(set(ids)):
            errors.append(f"{group} IDs must be unique")
    shortlist = data.get("shortlist", {})
    if not isinstance(shortlist, dict):
        errors.append("shortlist must be an object")
    else:
        for key in ("uxSourceIds", "platformSourceIds", "visualSourceIds"):
            refs = shortlist.get(key)
            if not isinstance(refs, list) or any(ref not in known for ref in refs):
                errors.append(f"shortlist.{key} must be an array of known source IDs")
    if data.get("confidence") not in CONFIDENCE:
        errors.append("confidence is invalid")
    if errors:
        for error in errors:
            print(f"ERROR: {error}")
        print(f"FAIL: {len(errors)} error(s)")
        return 1
    print(f"PASS: reference research valid ({len(sources)} sources)")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
