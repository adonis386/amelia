#!/usr/bin/env python3
"""Build a validated, embedded Mobile Design OS design-package.json."""

import argparse
import hashlib
import json
import subprocess
import sys
from datetime import date
from pathlib import Path


ROOT = Path(__file__).resolve().parents[2]
SPECS = {
    "productBrief": ("product-brief", ROOT / "skills/mobile-product-brief/scripts/validate_product_brief.py"),
    "designDna": ("design-dna", ROOT / "skills/analyze-mobile-ui/scripts/validate_design_dna.py"),
    "uxArchitecture": ("ux-architecture", ROOT / "skills/mobile-ux-architect/scripts/validate_ux_architecture.py"),
    "uiDesign": ("ui-design", ROOT / "skills/mobile-ui-design/scripts/validate_ui_design.py"),
    "review": ("design-review", ROOT / "skills/mobile-design-review/scripts/validate_review.py"),
}


def canonical_bytes(value):
    return json.dumps(value, ensure_ascii=False, sort_keys=True, separators=(",", ":")).encode("utf-8")


def digest(value):
    return hashlib.sha256(value).hexdigest()


def load_and_validate(key, source):
    path = Path(source).resolve()
    data = json.loads(path.read_text(encoding="utf-8"))
    kind, validator = SPECS[key]
    run = subprocess.run(
        [sys.executable, str(validator), str(path)],
        cwd=ROOT,
        text=True,
        capture_output=True,
    )
    output = (run.stdout + run.stderr).strip()
    if run.returncode:
        raise RuntimeError(f"{key} validation failed:\n{output}")
    try:
        stored_path = str(path.relative_to(ROOT))
    except ValueError:
        stored_path = str(path)
    artifact = {
        "kind": kind,
        "schemaVersion": data.get("schemaVersion", "unknown"),
        "path": stored_path,
        "sourceSha256": digest(path.read_bytes()),
        "dataSha256": digest(canonical_bytes(data)),
        "data": data,
    }
    validation = {"artifact": key, "validator": str(validator.relative_to(ROOT)), "result": "pass", "details": output.splitlines()[-1] if output else "pass"}
    return artifact, validation


def ids(records, field="id"):
    return sorted(record[field] for record in records if isinstance(record, dict) and field in record)


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--product-brief", required=True)
    parser.add_argument("--design-dna", required=True)
    parser.add_argument("--ux-architecture", required=True)
    parser.add_argument("--ui-design", required=True)
    parser.add_argument("--review", required=True)
    parser.add_argument("--output", required=True)
    parser.add_argument("--package-id")
    args = parser.parse_args()

    sources = {
        "productBrief": args.product_brief,
        "designDna": args.design_dna,
        "uxArchitecture": args.ux_architecture,
        "uiDesign": args.ui_design,
        "review": args.review,
    }
    artifacts, validations = {}, []
    for key, source in sources.items():
        artifacts[key], validation = load_and_validate(key, source)
        validations.append(validation)

    brief = artifacts["productBrief"]["data"]
    ux = artifacts["uxArchitecture"]["data"]
    ui = artifacts["uiDesign"]["data"]
    review = artifacts["review"]["data"]
    product_names = {
        brief.get("meta", {}).get("productName"),
        ux.get("meta", {}).get("productName"),
        ui.get("meta", {}).get("productName"),
        review.get("meta", {}).get("productName"),
    }
    product_names.discard(None)
    if len(product_names) != 1:
        raise RuntimeError(f"Product names disagree: {sorted(product_names)}")
    product_name = next(iter(product_names))
    findings = review.get("findings", [])
    blocker_count = sum(bool(f.get("blocker")) and f.get("status") == "open" for f in findings if isinstance(f, dict))
    open_p1_count = sum(f.get("severity") == "P1" and f.get("status") == "open" for f in findings if isinstance(f, dict))

    index = {
        "requirementIds": ids(ux.get("requirements", [])),
        "screenIds": ids(ux.get("screens", [])),
        "stateIds": ids(ux.get("stateMatrix", [])),
        "tokenIds": ids(ui.get("tokens", [])),
        "componentIds": ids(ui.get("components", [])),
        "findingIds": ids(findings),
    }
    index["counts"] = {key: len(value) for key, value in index.items()}
    pairs = [f"{key}:{artifact['dataSha256']}" for key, artifact in sorted(artifacts.items())]
    decision = review.get("decision", {})
    package = {
        "schemaVersion": "0.1.0",
        "meta": {
            "packageId": args.package_id or f"{product_name.lower().replace(' ', '-')}-{date.today().isoformat()}",
            "productName": product_name,
            "platform": ui.get("meta", {}).get("platform", "unknown"),
            "generatedAt": date.today().isoformat(),
            "packageMode": "embedded",
        },
        "artifacts": artifacts,
        "dependencyGraph": [
            {"from": "productBrief", "to": "uxArchitecture", "purpose": "product and trust contract"},
            {"from": "designDna", "to": "uiDesign", "purpose": "visual and adaptation contract"},
            {"from": "uxArchitecture", "to": "uiDesign", "purpose": "screen and state contract"},
            {"from": "productBrief", "to": "review", "purpose": "product review source"},
            {"from": "designDna", "to": "review", "purpose": "design review source"},
            {"from": "uxArchitecture", "to": "review", "purpose": "UX review source"},
            {"from": "uiDesign", "to": "review", "purpose": "UI review source"},
        ],
        "index": index,
        "qualityGates": {
            "artifactValidation": validations,
            "reviewResult": decision.get("result"),
            "reviewScore": review.get("score", {}).get("total"),
            "blockerCount": blocker_count,
            "openP1Count": open_p1_count,
            "nextStage": decision.get("nextStage"),
            "conditions": decision.get("conditions", []),
        },
        "integrity": {"artifactCount": len(artifacts), "aggregateSha256": digest("\n".join(pairs).encode("utf-8"))},
    }
    output = Path(args.output)
    output.parent.mkdir(parents=True, exist_ok=True)
    output.write_text(json.dumps(package, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(f"BUILT: {output} ({len(artifacts)} artifacts, review={decision.get('result')}, openP1={open_p1_count})")


if __name__ == "__main__":
    raise SystemExit(main())
