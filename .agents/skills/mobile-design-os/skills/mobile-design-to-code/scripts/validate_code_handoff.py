#!/usr/bin/env python3
"""Validate an implementation-ready mobile design handoff."""

import json
import sys
from pathlib import Path


STATUSES = {"planned", "pass", "fail", "not-tested"}
MODES = {"plan", "scaffold", "review"}
FRAMEWORK_SELECTION_SOURCES = {"project-default", "user-specified"}


def non_empty(value):
    return isinstance(value, str) and bool(value.strip())


def main():
    if len(sys.argv) != 2:
        print("Usage: validate_code_handoff.py <code-handoff.json>")
        return 2
    errors = []
    try:
        data = json.loads(Path(sys.argv[1]).read_text(encoding="utf-8"))
    except (OSError, json.JSONDecodeError) as exc:
        print(f"ERROR: {exc}")
        return 1
    required = {"schemaVersion", "meta", "scope", "tokenBindings", "componentBindings", "screenBindings", "platformMappings", "testMatrix", "deliverables", "openQuestions"}
    errors.extend(f"missing top-level key: {key}" for key in sorted(required - set(data)))
    if data.get("schemaVersion") != "0.1.0":
        errors.append("schemaVersion must equal 0.1.0")
    meta = data.get("meta", {})
    for key in ("productName", "platform", "framework", "frameworkVersion", "frameworkSelectionSource", "handoffMode", "confidence"):
        if not non_empty(meta.get(key)):
            errors.append(f"meta.{key} must be non-empty")
    if meta.get("frameworkSelectionSource") not in FRAMEWORK_SELECTION_SOURCES:
        errors.append("meta.frameworkSelectionSource is invalid")
    if meta.get("frameworkSelectionSource") == "project-default" and meta.get("framework") != "Flutter":
        errors.append("project-default handoff must use Flutter")
    if meta.get("handoffMode") not in MODES:
        errors.append("meta.handoffMode is invalid")
    scope = data.get("scope", {})
    for key in ("includedScreenIds", "includedStateIds", "buildEntry", "assumptions"):
        value = scope.get(key)
        if isinstance(value, list):
            if not value and key != "assumptions":
                errors.append(f"scope.{key} must not be empty")
        elif not non_empty(value):
            errors.append(f"scope.{key} must be non-empty")
    def check_records(group, fields, id_field=None):
        records = data.get(group, [])
        if not isinstance(records, list) or not records:
            errors.append(f"{group} must contain at least one record")
            return []
        ids = []
        for index, record in enumerate(records):
            if not isinstance(record, dict):
                errors.append(f"{group}[{index}] must be an object")
                continue
            if id_field:
                ids.append(record.get(id_field))
            for key in fields:
                if key == "evidence" and record.get("status") in {"planned", "not-tested"}:
                    continue
                value = record.get(key)
                if isinstance(value, list):
                    if not value:
                        errors.append(f"{group}[{index}].{key} must not be empty")
                elif not non_empty(value):
                    errors.append(f"{group}[{index}].{key} must be non-empty")
            if "status" in record and record.get("status") not in STATUSES:
                errors.append(f"{group}[{index}].status is invalid")
            if record.get("status") in {"pass", "fail"} and not non_empty(record.get("evidence")):
                errors.append(f"{group}[{index}] passing status requires evidence")
        if id_field and len(ids) != len(set(ids)):
            errors.append(f"{group} IDs must be unique")
        return records
    check_records("tokenBindings", ("designTokenId", "codeToken", "filePath", "status", "notes"), "designTokenId")
    check_records("componentBindings", ("designComponentId", "codeComponent", "filePath", "propsAndStates", "accessibility", "platformVariants", "status"), "designComponentId")
    check_records("screenBindings", ("sourceScreenId", "routeOrView", "stateMappings", "actions", "dataBoundary", "recovery", "acceptanceSignals"), "sourceScreenId")
    check_records("platformMappings", ("id", "capability", "platform", "implementation", "fallback", "verification"), "id")
    check_records("testMatrix", ("id", "category", "case", "expected", "status", "evidence"), "id")
    if meta.get("handoffMode") == "review" and not data.get("deliverables"):
        errors.append("review handoff requires implementation deliverables")
    if errors:
        for error in errors:
            print(f"ERROR: {error}")
        print(f"FAIL: {len(errors)} error(s)")
        return 1
    print(f"PASS: code handoff valid ({len(data['screenBindings'])} screens, {len(data['componentBindings'])} components)")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
