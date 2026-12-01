#!/usr/bin/env python3
"""Validate mobile design-review scoring, findings, and decision consistency."""

import json
import re
import sys
from pathlib import Path

DIMENSIONS = {
    "product-task": 20, "information-architecture-ux": 20,
    "visual-hierarchy-consistency": 20, "platform-native": 15,
    "state-completeness": 10, "accessibility-privacy-ethics": 10,
    "brand-differentiation": 5,
}
TOP = {"schemaVersion", "meta", "sources", "validationRuns", "decision", "score", "findings", "strengths", "notTested", "nextActions"}
FINDING = {"id", "severity", "blocker", "dimension", "title", "locations", "evidenceType", "evidence", "affectedUsers", "impact", "fix", "verification", "confidence", "status"}
STATUSES = {"open", "fixed", "accepted", "not-applicable"}
CONFIDENCE = {"high", "medium", "low", "unknown"}
DECISION_FIELDS = {"result", "nextStage", "conditions", "rationale"}


def main():
    if len(sys.argv) != 2:
        print("Usage: validate_review.py <review.json>")
        return 2
    try:
        data = json.loads(Path(sys.argv[1]).read_text(encoding="utf-8"))
    except (OSError, json.JSONDecodeError) as exc:
        print(f"ERROR: {exc}")
        return 1
    errors, warnings = [], []
    if data.get("schemaVersion") != "0.1.0": errors.append("$.schemaVersion must equal 0.1.0")
    for key in sorted(TOP - set(data)): errors.append(f"$ missing {key}")
    for key in ("sources", "validationRuns", "findings", "strengths", "notTested", "nextActions"):
        if not isinstance(data.get(key), list): errors.append(f"$.{key} must be an array")
    decision = data.get("decision", {})
    if not isinstance(decision, dict):
        errors.append("$.decision must be an object")
        decision = {}
    for field in sorted(DECISION_FIELDS - set(decision)):
        errors.append(f"$.decision missing {field}")
    if not isinstance(decision.get("conditions"), list): errors.append("$.decision.conditions must be an array")
    finding_ids, blockers, p1_open = set(), 0, 0
    for i, finding in enumerate(data.get("findings", []) if isinstance(data.get("findings"), list) else []):
        label = f"$.findings[{i}]"
        if not isinstance(finding, dict): errors.append(f"{label} must be object"); continue
        for field in sorted(FINDING - set(finding)): errors.append(f"{label} missing {field}")
        fid = finding.get("id")
        if not isinstance(fid, str) or not re.fullmatch(r"I\d+", fid): errors.append(f"{label}.id invalid")
        elif fid in finding_ids: errors.append(f"{label}.id duplicates {fid}")
        finding_ids.add(fid)
        if finding.get("severity") not in {"P0", "P1", "P2", "P3"}: errors.append(f"{label}.severity invalid")
        if finding.get("dimension") not in DIMENSIONS: errors.append(f"{label}.dimension invalid")
        if finding.get("evidenceType") not in {"observed", "derived", "risk", "not-tested"}: errors.append(f"{label}.evidenceType invalid")
        if finding.get("status") not in STATUSES: errors.append(f"{label}.status invalid")
        if finding.get("confidence") not in CONFIDENCE: errors.append(f"{label}.confidence invalid")
        if not isinstance(finding.get("blocker"), bool): errors.append(f"{label}.blocker must be boolean")
        if not isinstance(finding.get("locations"), list) or not finding.get("locations"): errors.append(f"{label}.locations must be a non-empty array")
        for field in ("title", "evidence", "affectedUsers", "impact", "fix", "verification"):
            if not isinstance(finding.get(field), str) or not finding.get(field).strip(): errors.append(f"{label}.{field} must be a non-empty string")
        if finding.get("severity") == "P0" and finding.get("blocker") is not True: errors.append(f"{label}: P0 must be blocker")
        if finding.get("blocker") is True and finding.get("status") == "open": blockers += 1
        if finding.get("severity") == "P1" and finding.get("status") == "open": p1_open += 1
    dimensions = data.get("score", {}).get("dimensions", [])
    seen, awarded_total, maximum_total = set(), 0, 0
    for i, dim in enumerate(dimensions):
        if not isinstance(dim, dict):
            errors.append(f"$.score.dimensions[{i}] must be an object")
            continue
        name = dim.get("id")
        if name not in DIMENSIONS: errors.append(f"$.score.dimensions[{i}].id invalid"); continue
        if name in seen: errors.append(f"$.score.dimensions[{i}].id duplicates {name}")
        seen.add(name)
        for field in ("id", "maximum", "awarded", "deductionFindingIds"):
            if field not in dim: errors.append(f"$.score.dimensions[{i}] missing {field}")
        if not isinstance(dim.get("deductionFindingIds"), list): errors.append(f"$.score.dimensions[{i}].deductionFindingIds must be an array")
        if dim.get("maximum") != DIMENSIONS[name]: errors.append(f"$.score.dimensions[{i}].maximum must be {DIMENSIONS[name]}")
        awarded = dim.get("awarded")
        if not isinstance(awarded, int) or not 0 <= awarded <= DIMENSIONS[name]: errors.append(f"$.score.dimensions[{i}].awarded invalid")
        else: awarded_total += awarded
        maximum_total += dim.get("maximum", 0) if isinstance(dim.get("maximum"), int) else 0
        for fid in dim.get("deductionFindingIds", []):
            if fid not in finding_ids: errors.append(f"$.score.dimensions[{i}] references unknown {fid}")
    for name in sorted(set(DIMENSIONS) - seen): errors.append(f"$.score.dimensions missing {name}")
    if maximum_total != 100 or data.get("score", {}).get("maximum") != 100: errors.append("$.score maximum must total 100")
    if data.get("score", {}).get("total") != awarded_total: errors.append("$.score.total must equal awarded sum")
    result = decision.get("result")
    if result not in {"pass", "conditional-pass", "fail"}: errors.append("$.decision.result invalid")
    if blockers and result != "fail": errors.append("Decision must fail when blockers exist")
    if not blockers and result == "fail": warnings.append("Decision is fail without a blocker")
    if p1_open and result == "pass": errors.append("Decision cannot pass with open P1 findings")
    for message in errors: print(f"ERROR: {message}")
    for message in warnings: print(f"WARNING: {message}")
    if errors:
        print(f"FAIL: {len(errors)} error(s), {len(warnings)} warning(s)"); return 1
    print(f"PASS: 0 errors, {len(warnings)} warning(s)"); return 0


if __name__ == "__main__": raise SystemExit(main())
