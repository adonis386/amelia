#!/usr/bin/env python3
"""Compare two validated Mobile Design OS packages for repeat-run stability."""

import argparse
import difflib
import json
import re
import subprocess
import sys
from datetime import date
from pathlib import Path


ROOT = Path(__file__).resolve().parents[2]
VALIDATOR = ROOT / "shared/scripts/validate_design_package.py"
ARTIFACT_KEYS = {"productBrief", "designDna", "uxArchitecture", "uiDesign", "review"}
INDEX_KEYS = ["requirementIds", "screenIds", "stateIds", "tokenIds", "componentIds"]


def load(path):
    return json.loads(Path(path).read_text(encoding="utf-8"))


def normalize(value):
    text = value if isinstance(value, str) else json.dumps(value, ensure_ascii=False, sort_keys=True)
    return " ".join(re.sub(r"[^\w]+", " ", text.casefold(), flags=re.UNICODE).split())


def similarity(left, right):
    left, right = normalize(left), normalize(right)
    if not left and not right:
        return 1.0
    if not left or not right:
        return 0.0
    return difflib.SequenceMatcher(None, left, right).ratio()


def jaccard(left, right):
    left, right = set(left), set(right)
    if not left and not right:
        return 1.0
    return len(left & right) / len(left | right)


def count_similarity(left, right):
    if left == right == 0:
        return 1.0
    return min(left, right) / max(left, right)


def record_text(record, fields):
    return " ".join(str(record.get(field, "")) for field in fields)


def semantic_match(left_records, right_records, fields):
    """Greedily pair the most similar records and penalize missing records."""
    left = [record_text(item, fields) for item in left_records if isinstance(item, dict)]
    right = [record_text(item, fields) for item in right_records if isinstance(item, dict)]
    total = max(len(left), len(right))
    if total == 0:
        return 1.0, []
    candidates = sorted(
        ((similarity(a, b), i, j) for i, a in enumerate(left) for j, b in enumerate(right)),
        reverse=True,
    )
    used_left, used_right, pairs = set(), set(), []
    for score, i, j in candidates:
        if i in used_left or j in used_right:
            continue
        used_left.add(i)
        used_right.add(j)
        pairs.append({"baseline": left[i], "candidate": right[j], "similarity": round(score, 4)})
    return sum(pair["similarity"] for pair in pairs) / total, sorted(pairs, key=lambda item: item["similarity"])


def validate(path):
    result = subprocess.run([sys.executable, str(VALIDATOR), str(path)], cwd=ROOT, text=True, capture_output=True)
    if result.returncode:
        raise ValueError((result.stdout + result.stderr).strip())
    return (result.stdout + result.stderr).strip().splitlines()[-1]


def embedded(package, artifact):
    return package["artifacts"][artifact]["data"]


def weighted_average(items):
    return sum(score * weight for score, weight in items) / sum(weight for _, weight in items)


def compare(baseline, candidate, threshold):
    baseline_meta, candidate_meta = baseline.get("meta", {}), candidate.get("meta", {})
    product_match = baseline_meta.get("productName") == candidate_meta.get("productName")
    platform_match = baseline_meta.get("platform") == candidate_meta.get("platform")

    baseline_artifacts = baseline.get("artifacts", {})
    candidate_artifacts = candidate.get("artifacts", {})
    artifact_key_score = jaccard(baseline_artifacts, candidate_artifacts)
    package_schema_score = float(baseline.get("schemaVersion") == candidate.get("schemaVersion"))
    artifact_schema_scores = [
        float(baseline_artifacts.get(key, {}).get("schemaVersion") == candidate_artifacts.get(key, {}).get("schemaVersion"))
        for key in sorted(ARTIFACT_KEYS)
    ]
    artifact_contract = weighted_average([
        (artifact_key_score, 5),
        (package_schema_score, 2),
        (sum(artifact_schema_scores) / len(artifact_schema_scores), 5),
        (float(product_match), 2),
        (float(platform_match), 1),
    ])

    baseline_index, candidate_index = baseline.get("index", {}), candidate.get("index", {})
    id_details = {key: jaccard(baseline_index.get(key, []), candidate_index.get(key, [])) for key in INDEX_KEYS}
    id_structure = sum(id_details.values()) / len(id_details)
    count_details = {
        key: count_similarity(len(baseline_index.get(key, [])), len(candidate_index.get(key, [])))
        for key in INDEX_KEYS
    }
    count_stability = sum(count_details.values()) / len(count_details)

    baseline_ux, candidate_ux = embedded(baseline, "uxArchitecture"), embedded(candidate, "uxArchitecture")
    baseline_ui, candidate_ui = embedded(baseline, "uiDesign"), embedded(candidate, "uiDesign")
    baseline_dna, candidate_dna = embedded(baseline, "designDna"), embedded(candidate, "designDna")
    semantic_specs = [
        ("requirements", baseline_ux.get("requirements", []), candidate_ux.get("requirements", []), ["statement", "kind", "priority"], 8),
        ("screens", baseline_ux.get("screens", []), candidate_ux.get("screens", []), ["name", "responsibility", "primaryAction"], 7),
        ("states", baseline_ux.get("stateMatrix", []), candidate_ux.get("stateMatrix", []), ["name", "meaning", "recovery"], 6),
        ("components", baseline_ui.get("components", []), candidate_ui.get("components", []), ["name", "purpose"], 5),
        ("adaptation", baseline_dna.get("adaptation", []), candidate_dna.get("adaptation", []), ["classification", "sourcePrinciple", "targetDecision", "difference"], 4),
    ]
    semantic_details, semantic_items = {}, []
    low_similarity_pairs = {}
    for name, left, right, fields, weight in semantic_specs:
        score, pairs = semantic_match(left, right, fields)
        semantic_details[name] = score
        semantic_items.append((score, weight))
        low_similarity_pairs[name] = [pair for pair in pairs if pair["similarity"] < 0.55][:5]
    semantic_stability = weighted_average(semantic_items)

    baseline_review, candidate_review = embedded(baseline, "review"), embedded(candidate, "review")
    baseline_gates, candidate_gates = baseline.get("qualityGates", {}), candidate.get("qualityGates", {})
    review_result_score = float(baseline_gates.get("reviewResult") == candidate_gates.get("reviewResult"))
    blocker_score = count_similarity(baseline_gates.get("blockerCount", 0), candidate_gates.get("blockerCount", 0))
    open_p1_score = count_similarity(baseline_gates.get("openP1Count", 0), candidate_gates.get("openP1Count", 0))
    review_score_value = max(0.0, 1.0 - abs(baseline_gates.get("reviewScore", 0) - candidate_gates.get("reviewScore", 0)) / 20)
    next_stage_score = similarity(baseline_gates.get("nextStage", ""), candidate_gates.get("nextStage", ""))
    thesis_score = similarity(baseline_ui.get("designThesis", {}), candidate_ui.get("designThesis", {}))
    decision_details = {
        "reviewResult": review_result_score,
        "blockerCount": blocker_score,
        "openP1Count": open_p1_score,
        "reviewScore": review_score_value,
        "nextStage": next_stage_score,
        "designThesis": thesis_score,
    }
    decision_stability = weighted_average([
        (review_result_score, 4), (blocker_score, 3), (open_p1_score, 2),
        (review_score_value, 2), (next_stage_score, 1), (thesis_score, 3),
    ])

    categories = {
        "artifactContract": {"weight": 15, "score": artifact_contract},
        "idStructure": {"weight": 25, "score": id_structure},
        "countStability": {"weight": 15, "score": count_stability},
        "semanticStability": {"weight": 30, "score": semantic_stability},
        "decisionStability": {"weight": 15, "score": decision_stability},
    }
    total = round(sum(item["score"] * item["weight"] for item in categories.values()), 2)
    for item in categories.values():
        item["score"] = round(item["score"] * 100, 2)

    return {
        "schemaVersion": "0.1.0",
        "meta": {
            "productName": baseline_meta.get("productName", "unknown"),
            "baselinePackageId": baseline_meta.get("packageId", "unknown"),
            "candidatePackageId": candidate_meta.get("packageId", "unknown"),
            "generatedAt": date.today().isoformat(),
            "threshold": threshold,
        },
        "decision": {
            "result": "pass" if product_match and platform_match and total >= threshold else "needs-review",
            "score": total,
            "productMatch": product_match,
            "platformMatch": platform_match,
            "interpretation": "Repeat-run stability only; this score does not prove design quality, correctness, or evaluator independence.",
        },
        "categories": categories,
        "details": {
            "idJaccard": {key: round(value * 100, 2) for key, value in id_details.items()},
            "countSimilarity": {key: round(value * 100, 2) for key, value in count_details.items()},
            "semanticSimilarity": {key: round(value * 100, 2) for key, value in semantic_details.items()},
            "decisionSimilarity": {key: round(value * 100, 2) for key, value in decision_details.items()},
            "countDelta": {
                key: len(candidate_index.get(key, [])) - len(baseline_index.get(key, [])) for key in INDEX_KEYS
            },
            "lowSimilarityPairs": low_similarity_pairs,
            "reviewFindingCounts": {
                "baseline": len(baseline_review.get("findings", [])),
                "candidate": len(candidate_review.get("findings", [])),
            },
        },
    }


def markdown_report(report):
    decision, meta = report["decision"], report["meta"]
    rows = "\n".join(
        f"| {name} | {data['score']:.2f} | {data['weight']} |"
        for name, data in report["categories"].items()
    )
    deltas = "\n".join(f"- {key}: {value:+d}" for key, value in report["details"]["countDelta"].items())
    return f"""# Design Package consistency report

> Product: {meta['productName']}  
> Baseline: `{meta['baselinePackageId']}`  
> Candidate: `{meta['candidatePackageId']}`  
> Result: {decision['result']}  
> Score: {decision['score']:.2f}/100  
> Threshold: {meta['threshold']:.2f}

## Category scores

| Category | Score | Weight |
| --- | ---: | ---: |
{rows}

## Count deltas

{deltas}

## Interpretation

{decision['interpretation']}
"""


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("baseline")
    parser.add_argument("candidate")
    parser.add_argument("--minimum", type=float, default=85.0)
    parser.add_argument("--output-json")
    parser.add_argument("--output-md")
    args = parser.parse_args()
    if not 0 <= args.minimum <= 100:
        parser.error("--minimum must be between 0 and 100")

    try:
        baseline_validation = validate(args.baseline)
        candidate_validation = validate(args.candidate)
        report = compare(load(args.baseline), load(args.candidate), args.minimum)
    except (OSError, json.JSONDecodeError, KeyError, TypeError, ValueError) as exc:
        print(f"ERROR: {exc}")
        return 2

    report["validation"] = {"baseline": baseline_validation, "candidate": candidate_validation}
    rendered = json.dumps(report, ensure_ascii=False, indent=2) + "\n"
    if args.output_json:
        output = Path(args.output_json)
        output.parent.mkdir(parents=True, exist_ok=True)
        output.write_text(rendered, encoding="utf-8")
    if args.output_md:
        output = Path(args.output_md)
        output.parent.mkdir(parents=True, exist_ok=True)
        output.write_text(markdown_report(report), encoding="utf-8")

    print(f"{report['decision']['result'].upper()}: {report['decision']['score']:.2f}/100 (minimum {args.minimum:.2f})")
    return 0 if report["decision"]["result"] == "pass" else 1


if __name__ == "__main__":
    raise SystemExit(main())
