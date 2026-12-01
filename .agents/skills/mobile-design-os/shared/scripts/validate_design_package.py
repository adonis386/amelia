#!/usr/bin/env python3
"""Validate Design Package structure, embedded integrity, indexes, and quality gates."""

import hashlib
import json
import sys
from pathlib import Path


ROOT = Path(__file__).resolve().parents[2]
ARTIFACTS = {"productBrief", "designDna", "uxArchitecture", "uiDesign", "review"}
TOP = {"schemaVersion", "meta", "artifacts", "dependencyGraph", "index", "qualityGates", "integrity"}


def canonical_bytes(value):
    return json.dumps(value, ensure_ascii=False, sort_keys=True, separators=(",", ":")).encode("utf-8")


def digest(value):
    return hashlib.sha256(value).hexdigest()


def record_ids(records, field="id"):
    return sorted(record[field] for record in records if isinstance(record, dict) and field in record)


def main():
    if len(sys.argv) != 2:
        print("Usage: validate_design_package.py <design-package.json>")
        return 2
    try:
        package = json.loads(Path(sys.argv[1]).read_text(encoding="utf-8"))
    except (OSError, json.JSONDecodeError) as exc:
        print(f"ERROR: {exc}")
        return 1
    errors, warnings = [], []
    if package.get("schemaVersion") != "0.1.0": errors.append("$.schemaVersion must equal 0.1.0")
    for key in sorted(TOP - set(package)): errors.append(f"$ missing {key}")
    meta = package.get("meta", {})
    if meta.get("packageMode") != "embedded": errors.append("$.meta.packageMode must equal embedded")
    if meta.get("platform") not in {"ios", "android", "cross-platform", "unknown"}: errors.append("$.meta.platform invalid")
    artifacts = package.get("artifacts", {})
    if set(artifacts) != ARTIFACTS: errors.append(f"$.artifacts must contain exactly {sorted(ARTIFACTS)}")
    pairs = []
    for key in sorted(ARTIFACTS):
        artifact = artifacts.get(key, {})
        label = f"$.artifacts.{key}"
        for field in ("kind", "schemaVersion", "path", "sourceSha256", "dataSha256", "data"):
            if field not in artifact: errors.append(f"{label} missing {field}")
        data = artifact.get("data")
        if not isinstance(data, dict): errors.append(f"{label}.data must be object"); continue
        actual_data = digest(canonical_bytes(data))
        if artifact.get("dataSha256") != actual_data: errors.append(f"{label}.dataSha256 mismatch")
        if artifact.get("schemaVersion") != data.get("schemaVersion"): errors.append(f"{label}.schemaVersion differs from embedded data")
        pairs.append(f"{key}:{actual_data}")
        source = Path(artifact.get("path", ""))
        source = source if source.is_absolute() else ROOT / source
        if source.exists():
            if artifact.get("sourceSha256") != digest(source.read_bytes()): errors.append(f"{label}.sourceSha256 differs from current source")
            try:
                source_data = json.loads(source.read_text(encoding="utf-8"))
                if digest(canonical_bytes(source_data)) != actual_data:
                    errors.append(f"{label}.data differs from current source JSON")
            except (OSError, json.JSONDecodeError) as exc:
                errors.append(f"{label}.path is not readable JSON: {exc}")
        else:
            warnings.append(f"{label}.path is unavailable; embedded data remains verifiable")
    expected_aggregate = digest("\n".join(pairs).encode("utf-8"))
    if package.get("integrity", {}).get("artifactCount") != 5: errors.append("$.integrity.artifactCount must equal 5")
    if package.get("integrity", {}).get("aggregateSha256") != expected_aggregate: errors.append("$.integrity.aggregateSha256 mismatch")

    ux = artifacts.get("uxArchitecture", {}).get("data", {})
    ui = artifacts.get("uiDesign", {}).get("data", {})
    review = artifacts.get("review", {}).get("data", {})
    brief = artifacts.get("productBrief", {}).get("data", {})
    expected_index = {
        "requirementIds": record_ids(ux.get("requirements", [])),
        "screenIds": record_ids(ux.get("screens", [])),
        "stateIds": record_ids(ux.get("stateMatrix", [])),
        "tokenIds": record_ids(ui.get("tokens", [])),
        "componentIds": record_ids(ui.get("components", [])),
        "findingIds": record_ids(review.get("findings", [])),
    }
    index = package.get("index", {})
    for key, expected in expected_index.items():
        if index.get(key) != expected: errors.append(f"$.index.{key} differs from embedded artifact")
    expected_counts = {key: len(value) for key, value in expected_index.items()}
    if index.get("counts") != expected_counts: errors.append("$.index.counts mismatch")

    product_names = {
        brief.get("meta", {}).get("productName"), ux.get("meta", {}).get("productName"),
        ui.get("meta", {}).get("productName"), review.get("meta", {}).get("productName"),
    }
    product_names.discard(None)
    if len(product_names) != 1 or meta.get("productName") not in product_names: errors.append("Product names disagree across package")
    findings = review.get("findings", [])
    blockers = sum(bool(f.get("blocker")) and f.get("status") == "open" for f in findings if isinstance(f, dict))
    open_p1 = sum(f.get("severity") == "P1" and f.get("status") == "open" for f in findings if isinstance(f, dict))
    gates = package.get("qualityGates", {})
    decision = review.get("decision", {})
    checks = {
        "reviewResult": decision.get("result"), "reviewScore": review.get("score", {}).get("total"),
        "blockerCount": blockers, "openP1Count": open_p1, "nextStage": decision.get("nextStage"),
        "conditions": decision.get("conditions", []),
    }
    for key, expected in checks.items():
        if gates.get(key) != expected: errors.append(f"$.qualityGates.{key} mismatch")
    validation = gates.get("artifactValidation", [])
    validated = {item.get("artifact") for item in validation if isinstance(item, dict) and item.get("result") == "pass"}
    if validated != ARTIFACTS: errors.append("$.qualityGates.artifactValidation must pass all five artifacts")
    known = set(ARTIFACTS)
    for i, edge in enumerate(package.get("dependencyGraph", [])):
        if edge.get("from") not in known or edge.get("to") not in known: errors.append(f"$.dependencyGraph[{i}] references unknown artifact")

    for message in errors: print(f"ERROR: {message}")
    for message in warnings: print(f"WARNING: {message}")
    if errors:
        print(f"FAIL: {len(errors)} error(s), {len(warnings)} warning(s)")
        return 1
    print(f"PASS: 0 errors, {len(warnings)} warning(s)")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
