#!/usr/bin/env python3
"""Validate a mobile prototype behavior and test contract."""

import json
import sys
from pathlib import Path


STATUSES = {"not-tested", "pass", "fail", "blocked"}
EVIDENCE_STATUS = {"planned", "built", "tested"}


def non_empty(value):
    return isinstance(value, str) and bool(value.strip())


def main():
    if len(sys.argv) != 2:
        print("Usage: validate_prototype.py <prototype.json>")
        return 2
    errors = []
    try:
        data = json.loads(Path(sys.argv[1]).read_text(encoding="utf-8"))
    except (OSError, json.JSONDecodeError) as exc:
        print(f"ERROR: {exc}")
        return 1
    required = {"schemaVersion", "meta", "scope", "nodes", "transitions", "failureHooks", "runtimeChecks", "testCases", "deliverables", "openQuestions"}
    errors.extend(f"missing top-level key: {key}" for key in sorted(required - set(data)))
    if data.get("schemaVersion") != "0.1.0":
        errors.append("schemaVersion must equal 0.1.0")
    meta = data.get("meta", {})
    for key in ("productName", "platform", "prototypeTarget", "evidenceStatus", "confidence"):
        if not non_empty(meta.get(key)):
            errors.append(f"meta.{key} must be non-empty")
    if meta.get("evidenceStatus") not in EVIDENCE_STATUS:
        errors.append("meta.evidenceStatus is invalid")
    node_ids = []
    for index, node in enumerate(data.get("nodes", [])):
        if not isinstance(node, dict):
            errors.append(f"nodes[{index}] must be an object")
            continue
        node_ids.append(node.get("id"))
        for key in ("id", "screenId", "stateId", "kind", "entry", "primaryAction", "feedback", "exit"):
            if not non_empty(node.get(key)):
                errors.append(f"nodes[{index}].{key} must be non-empty")
    if not node_ids:
        errors.append("nodes must contain at least one node")
    if len(node_ids) != len(set(node_ids)):
        errors.append("node IDs must be unique")
    known_nodes = set(node_ids)
    transition_ids = []
    for index, transition in enumerate(data.get("transitions", [])):
        if not isinstance(transition, dict):
            errors.append(f"transitions[{index}] must be an object")
            continue
        transition_ids.append(transition.get("id"))
        for key in ("id", "fromNodeId", "trigger", "systemResponse", "motion", "feedback", "toNodeId", "recovery"):
            if not non_empty(transition.get(key)):
                errors.append(f"transitions[{index}].{key} must be non-empty")
        if transition.get("fromNodeId") not in known_nodes or transition.get("toNodeId") not in known_nodes:
            errors.append(f"transitions[{index}] must reference known node IDs")
    if len(transition_ids) != len(set(transition_ids)):
        errors.append("transition IDs must be unique")
    for group in ("failureHooks", "runtimeChecks", "testCases"):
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
            if group == "failureHooks":
                required_keys = ("id", "area", "trigger", "injectedOutcome", "expectedTruth")
            elif group == "runtimeChecks":
                required_keys = ("id", "category", "case", "deviceOrSetting", "expected", "status", "evidence")
            else:
                required_keys = ("id", "flowId", "preconditions", "actions", "expectedResult", "status", "evidence")
            for key in required_keys:
                value = record.get(key)
                if key == "evidence" and group in {"runtimeChecks", "testCases"} and record.get("status") in {"not-tested", "blocked"}:
                    continue
                if isinstance(value, list):
                    if not value:
                        errors.append(f"{group}[{index}].{key} must not be empty")
                elif not non_empty(value):
                    errors.append(f"{group}[{index}].{key} must be non-empty")
            if group in {"runtimeChecks", "testCases"}:
                if record.get("status") not in STATUSES:
                    errors.append(f"{group}[{index}].status is invalid")
                if record.get("status") in {"pass", "fail"} and not non_empty(record.get("evidence")):
                    errors.append(f"{group}[{index}] passing status requires evidence")
        if len(ids) != len(set(ids)):
            errors.append(f"{group} IDs must be unique")
    if meta.get("evidenceStatus") == "tested":
        passing_tests = [record for record in data.get("testCases", []) if isinstance(record, dict) and record.get("status") == "pass"]
        passing_accessibility = [record for record in data.get("runtimeChecks", []) if isinstance(record, dict) and record.get("status") == "pass" and record.get("category") in {"accessibility", "system"}]
        if not passing_tests or not passing_accessibility:
            errors.append("tested evidenceStatus requires a passing core test and accessibility/system check")
    if errors:
        for error in errors:
            print(f"ERROR: {error}")
        print(f"FAIL: {len(errors)} error(s)")
        return 1
    print(f"PASS: prototype contract valid ({len(node_ids)} nodes, {len(transition_ids)} transitions)")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
