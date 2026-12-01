#!/usr/bin/env python3
"""Validate a mobile platform-guidelines review contract."""

import json
import sys
from pathlib import Path


STATUSES = {"pass", "fail", "not-tested", "not-applicable"}
DECISIONS = {"pass", "conditional", "fail"}
PLATFORMS = {"ios", "android", "cross-platform"}


def non_empty(value):
    return isinstance(value, str) and bool(value.strip())


def main():
    if len(sys.argv) != 2:
        print("Usage: validate_platform_guidelines.py <platform-guidelines.json>")
        return 2
    errors = []
    try:
        data = json.loads(Path(sys.argv[1]).read_text(encoding="utf-8"))
    except (OSError, json.JSONDecodeError) as exc:
        print(f"ERROR: {exc}")
        return 1
    required = {"schemaVersion", "meta", "sources", "outcomeParity", "rules", "checks", "fallbacks", "deviceTestPlan", "decision", "openQuestions"}
    errors.extend(f"missing top-level key: {key}" for key in sorted(required - set(data)))
    if data.get("schemaVersion") != "0.1.0":
        errors.append("schemaVersion must equal 0.1.0")
    meta = data.get("meta", {})
    for key in ("productName", "platformMode", "checkedAt", "confidence"):
        if not non_empty(meta.get(key)):
            errors.append(f"meta.{key} must be non-empty")
    if meta.get("platformMode") not in PLATFORMS:
        errors.append("meta.platformMode is invalid")
    source_ids = []
    for index, source in enumerate(data.get("sources", [])):
        if not isinstance(source, dict):
            errors.append(f"sources[{index}] must be an object")
            continue
        source_ids.append(source.get("id"))
        for key in ("id", "title", "urlOrPath", "platform", "versionScope", "checkedAt", "limitations"):
            if not non_empty(source.get(key)):
                errors.append(f"sources[{index}].{key} must be non-empty")
        if source.get("platform") not in PLATFORMS:
            errors.append(f"sources[{index}].platform is invalid")
    if len(source_ids) != len(set(source_ids)):
        errors.append("source IDs must be unique")
    known_sources = set(source_ids)
    for index, parity in enumerate(data.get("outcomeParity", [])):
        if not isinstance(parity, dict):
            errors.append(f"outcomeParity[{index}] must be an object")
            continue
        for key in ("id", "outcome", "iosExpression", "androidExpression", "differenceReason", "acceptanceSignal"):
            if not non_empty(parity.get(key)):
                errors.append(f"outcomeParity[{index}].{key} must be non-empty")
    rule_ids = []
    for index, rule in enumerate(data.get("rules", [])):
        if not isinstance(rule, dict):
            errors.append(f"rules[{index}] must be an object")
            continue
        rule_ids.append(rule.get("id"))
        for key in ("id", "platform", "area", "statement", "priority", "verification"):
            if not non_empty(rule.get(key)):
                errors.append(f"rules[{index}].{key} must be non-empty")
        if rule.get("platform") not in PLATFORMS:
            errors.append(f"rules[{index}].platform is invalid")
        if not isinstance(rule.get("sourceIds"), list) or not rule["sourceIds"] or any(ref not in known_sources for ref in rule["sourceIds"]):
            errors.append(f"rules[{index}].sourceIds must reference known sources")
    if len(rule_ids) != len(set(rule_ids)):
        errors.append("rule IDs must be unique")
    known_rules = set(rule_ids)
    check_ids = []
    for index, check in enumerate(data.get("checks", [])):
        if not isinstance(check, dict):
            errors.append(f"checks[{index}] must be an object")
            continue
        check_ids.append(check.get("id"))
        for key in ("id", "target", "status", "evidence", "owner", "fix", "verification"):
            if key == "evidence" and check.get("status") in {"not-tested", "not-applicable"}:
                continue
            if not non_empty(check.get(key)):
                errors.append(f"checks[{index}].{key} must be non-empty")
        if check.get("status") not in STATUSES:
            errors.append(f"checks[{index}].status is invalid")
        if check.get("status") in {"pass", "fail"} and not non_empty(check.get("evidence")):
            errors.append(f"checks[{index}] passing status requires evidence")
        if not isinstance(check.get("ruleIds"), list) or not check["ruleIds"] or any(ref not in known_rules for ref in check["ruleIds"]):
            errors.append(f"checks[{index}].ruleIds must reference known rules")
    if len(check_ids) != len(set(check_ids)):
        errors.append("check IDs must be unique")
    for index, fallback in enumerate(data.get("fallbacks", [])):
        if not isinstance(fallback, dict):
            errors.append(f"fallbacks[{index}] must be an object")
            continue
        for key in ("id", "systemSurface", "deniedOrUnavailableState", "inAppFallback", "coreValuePreserved"):
            if not non_empty(fallback.get(key)):
                errors.append(f"fallbacks[{index}].{key} must be non-empty")
    decision = data.get("decision", {})
    if decision.get("result") not in DECISIONS:
        errors.append("decision.result is invalid")
    if decision.get("result") == "conditional" and not isinstance(decision.get("conditions"), list):
        errors.append("conditional decision requires conditions array")
    if decision.get("result") == "pass" and any(check.get("status") == "fail" for check in data.get("checks", []) if isinstance(check, dict)):
        errors.append("pass decision cannot contain a failed check")
    if errors:
        for error in errors:
            print(f"ERROR: {error}")
        print(f"FAIL: {len(errors)} error(s)")
        return 1
    print(f"PASS: platform review valid ({len(rule_ids)} rules, {len(check_ids)} checks)")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
