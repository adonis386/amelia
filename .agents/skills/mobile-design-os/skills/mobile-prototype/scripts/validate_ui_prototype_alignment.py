#!/usr/bin/env python3
"""Validate that a UI design contract is represented by a behavior prototype."""

import argparse
import json
import re
import sys
from pathlib import Path


def load(path):
    return json.loads(Path(path).read_text(encoding="utf-8"))


def non_empty(value):
    return isinstance(value, str) and bool(value.strip())


def state_text(state):
    return " ".join(str(state.get(key, "")) for key in ("stateId", "name", "changes", "feedback", "actions")).lower()


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--ui-design", required=True)
    parser.add_argument("--prototype", required=True)
    parser.add_argument("--alignment-report")
    args = parser.parse_args()
    errors = []
    try:
        ui = load(args.ui_design)
        prototype = load(args.prototype)
    except (OSError, json.JSONDecodeError) as exc:
        print(f"ERROR: {exc}")
        return 1

    nodes = prototype.get("nodes", [])
    node_keys = {(node.get("screenId"), node.get("stateId")) for node in nodes if isinstance(node, dict)}
    node_ids = {node.get("id") for node in nodes if isinstance(node, dict)}
    transitions = prototype.get("transitions", [])
    for index, transition in enumerate(transitions):
        if not isinstance(transition, dict):
            errors.append(f"prototype.transitions[{index}] must be an object")
            continue
        if transition.get("fromNodeId") not in node_ids or transition.get("toNodeId") not in node_ids:
            errors.append(f"prototype.transitions[{index}] references an unknown node")

    coverage = prototype.get("coverage")
    if not isinstance(coverage, list):
        errors.append("prototype.coverage must be an array generated from the UI contract")
        coverage = []
    coverage_by_screen = {item.get("sourceScreenId"): item for item in coverage if isinstance(item, dict)}
    interactions = prototype.get("interactionCoverage")
    if not isinstance(interactions, list):
        errors.append("prototype.interactionCoverage must be an array generated from UI interactions")
        interactions = []
    interactions_by_screen = {}
    for item in interactions:
        if isinstance(item, dict):
            interactions_by_screen.setdefault(item.get("screenId"), []).append(item)

    all_states = 0
    missing_states = []
    for screen in ui.get("screens", []):
        sid = screen.get("sourceScreenId")
        states = [state for state in screen.get("stateSpecs", []) if isinstance(state, dict) and state.get("stateId")]
        all_states += len(states)
        required_ids = {state["stateId"] for state in states}
        covered_ids = {state_id for screen_id, state_id in node_keys if screen_id == sid}
        missing = sorted(required_ids - covered_ids)
        if missing:
            missing_states.extend(f"{sid}/{state_id}" for state_id in missing)
            errors.append(f"screen {sid} is missing prototype states: {', '.join(missing)}")
        report = coverage_by_screen.get(sid)
        if not report:
            errors.append(f"screen {sid} has no prototype coverage record")
        elif set(report.get("requiredStateIds", [])) != required_ids or set(report.get("prototypeNodeIds", [])) != {node.get("id") for node in nodes if isinstance(node, dict) and node.get("screenId") == sid}:
            errors.append(f"screen {sid} coverage record does not match prototype nodes")
        screen_interactions = screen.get("interactions", [])
        records = interactions_by_screen.get(sid, [])
        if len(records) != len(screen_interactions):
            errors.append(f"screen {sid} interaction coverage count does not match UI interactions")
        for index, action in enumerate(screen_interactions, start=1):
            item = next((record for record in records if record.get("id") == f"{sid}-I{index}"), None)
            if not item:
                errors.append(f"missing interaction coverage record: {sid}-I{index}")
                continue
            if not non_empty(item.get("action")):
                errors.append(f"interaction {sid}-I{index} has no action text")
            target_screens = sorted(set(re.findall(r"\bS\d+\b", str(action))))
            if target_screens and item.get("status") != "mapped":
                errors.append(f"interaction {sid}-I{index} has an explicit target but no transition")
            if item.get("status") not in {"mapped", "rule-only"}:
                errors.append(f"interaction {sid}-I{index} is not mapped or explicitly marked rule-only")

    failure_hooks = prototype.get("failureHooks", [])
    hook_text = " ".join(json.dumps(item, ensure_ascii=False).lower() for item in failure_hooks)
    risky_states = []
    for screen in ui.get("screens", []):
        for state in screen.get("stateSpecs", []):
            if any(word in state_text(state) for word in ("failure", "failed", "offline", "denied", "delete", "keyboard", "accessibility", "loading", "interrupted")):
                risky_states.append((state.get("stateId"), state))
    for state_id, state in risky_states:
        needles = (str(state_id).lower(), str(state.get("name", "")).lower())
        if not any(needle and needle in hook_text for needle in needles):
            errors.append(f"high-risk UI state {state_id} has no failure/recovery hook")

    if args.alignment_report:
        try:
            report = load(args.alignment_report)
            if report.get("summary", {}).get("missingStateCount") != len(missing_states):
                errors.append("alignment report missingStateCount disagrees with the source contracts")
            if report.get("summary", {}).get("status") != ("pass" if not missing_states else "fail"):
                errors.append("alignment report status disagrees with the source contracts")
        except (OSError, json.JSONDecodeError) as exc:
            errors.append(f"alignment report is unreadable: {exc}")

    if errors:
        for error in errors:
            print(f"ERROR: {error}")
        print(f"FAIL: {len(errors)} error(s)")
        return 1
    print(f"PASS: UI/prototype alignment valid ({len(ui.get('screens', []))} screens, {all_states} states, {len(transitions)} transitions)")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
