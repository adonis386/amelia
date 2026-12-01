#!/usr/bin/env python3
"""Validate mobile-ux-architect JSON structure and cross-references."""

import json
import re
import sys
from pathlib import Path


TOP = {
    "schemaVersion", "meta", "sourceBrief", "requirements", "assumptions",
    "actors", "objects", "scenarios", "journeys", "flows",
    "informationArchitecture", "screens", "stateMatrix", "permissions",
    "deviceSurfaces", "platformDifferences", "traceability",
    "openQuestions", "confidence",
}

ARRAY_KEYS = TOP - {
    "schemaVersion", "meta", "sourceBrief", "informationArchitecture", "confidence"
}

PATTERNS = {
    "requirements": r"R\d+",
    "actors": r"A\d+",
    "objects": r"O\d+",
    "scenarios": r"SC\d+",
    "journeys": r"J\d+",
    "flows": r"F\d+",
    "screens": r"S\d+",
    "stateMatrix": r"ST\d+",
}

REQUIRED = {
    "requirements": {"id", "statement", "priority", "sourcePath", "kind"},
    "actors": {"id", "name", "goal", "authority"},
    "objects": {"id", "name", "owner", "lifecycleStates", "transitions"},
    "scenarios": {"id", "name", "actorIds", "trigger", "outcome", "priority", "requirementIds"},
    "journeys": {"id", "scenarioId", "stages"},
    "flows": {"id", "scenarioId", "name", "entryConditions", "nodes", "completion", "interruption", "requirementIds"},
    "screens": {"id", "name", "responsibility", "requirementIds", "flowIds", "entryPoints", "primaryAction", "secondaryActions", "objectIds", "stateIds", "exits", "platformNotes"},
    "stateMatrix": {"id", "name", "scope", "trigger", "meaning", "availableActions", "recovery", "ownerIds", "requirementIds"},
}
REQUIREMENT_PRIORITIES = {"must", "should", "could"}
REQUIREMENT_KINDS = {"value", "functional", "trust", "accessibility", "recovery", "platform", "constraint"}
SCENARIO_PRIORITIES = {"critical", "important", "supporting"}
NODE_TYPES = {"entry", "action", "decision", "system", "feedback", "recovery", "completion"}


def main():
    if len(sys.argv) != 2:
        print("Usage: validate_ux_architecture.py <ux-architecture.json>")
        return 2
    try:
        data = json.loads(Path(sys.argv[1]).read_text(encoding="utf-8"))
    except (OSError, json.JSONDecodeError) as exc:
        print(f"ERROR: {exc}")
        return 1

    errors, warnings = [], []
    if data.get("schemaVersion") != "0.1.0":
        errors.append("$.schemaVersion must equal 0.1.0")
    for key in sorted(TOP - set(data)):
        errors.append(f"$ missing required key: {key}")
    for key in sorted(ARRAY_KEYS):
        if not isinstance(data.get(key), list):
            errors.append(f"$.{key} must be an array")

    ids = {}
    for key, pattern in PATTERNS.items():
        records = data.get(key, [])
        if not isinstance(records, list):
            continue
        ids[key] = set()
        for index, record in enumerate(records):
            label = f"$.{key}[{index}]"
            if not isinstance(record, dict):
                errors.append(f"{label} must be an object")
                continue
            record_id = record.get("id")
            if not isinstance(record_id, str) or not re.fullmatch(pattern, record_id):
                errors.append(f"{label}.id must match {pattern}")
            elif record_id in ids[key]:
                errors.append(f"{label}.id duplicates {record_id}")
            else:
                ids[key].add(record_id)
            for field in sorted(REQUIRED.get(key, set()) - set(record)):
                errors.append(f"{label} missing required key: {field}")

    req_ids = ids.get("requirements", set())
    screen_ids = ids.get("screens", set())
    flow_ids = ids.get("flows", set())
    scenario_ids = ids.get("scenarios", set())
    actor_ids = ids.get("actors", set())
    object_ids = ids.get("objects", set())
    state_ids = ids.get("stateMatrix", set())

    for index, record in enumerate(data.get("requirements", []) if isinstance(data.get("requirements"), list) else []):
        if not isinstance(record, dict):
            continue
        if record.get("priority") not in REQUIREMENT_PRIORITIES:
            errors.append(f"$.requirements[{index}].priority invalid")
        if record.get("kind") not in REQUIREMENT_KINDS:
            errors.append(f"$.requirements[{index}].kind invalid")

    for index, record in enumerate(data.get("scenarios", []) if isinstance(data.get("scenarios"), list) else []):
        if isinstance(record, dict) and record.get("priority") not in SCENARIO_PRIORITIES:
            errors.append(f"$.scenarios[{index}].priority invalid")

    def check_refs(records, field, valid, label):
        for index, record in enumerate(records if isinstance(records, list) else []):
            if not isinstance(record, dict):
                continue
            refs = record.get(field, [])
            if not isinstance(refs, list):
                errors.append(f"$.{label}[{index}].{field} must be an array")
                continue
            for ref in refs:
                if ref not in valid:
                    errors.append(f"$.{label}[{index}].{field} references unknown {ref}")

    check_refs(data.get("scenarios", []), "actorIds", actor_ids, "scenarios")
    check_refs(data.get("scenarios", []), "requirementIds", req_ids, "scenarios")
    check_refs(data.get("flows", []), "requirementIds", req_ids, "flows")
    check_refs(data.get("screens", []), "requirementIds", req_ids, "screens")
    check_refs(data.get("screens", []), "flowIds", flow_ids, "screens")
    check_refs(data.get("screens", []), "objectIds", object_ids, "screens")
    check_refs(data.get("screens", []), "stateIds", state_ids, "screens")
    check_refs(data.get("stateMatrix", []), "requirementIds", req_ids, "stateMatrix")
    check_refs(data.get("stateMatrix", []), "ownerIds", screen_ids, "stateMatrix")
    check_refs(data.get("permissions", []), "requirementIds", req_ids, "permissions")
    check_refs(data.get("deviceSurfaces", []), "requirementIds", req_ids, "deviceSurfaces")
    check_refs(data.get("platformDifferences", []), "requirementIds", req_ids, "platformDifferences")

    for index, record in enumerate(data.get("objects", []) if isinstance(data.get("objects"), list) else []):
        if not isinstance(record, dict):
            continue
        states = record.get("lifecycleStates")
        transitions = record.get("transitions")
        if not isinstance(states, list) or not all(isinstance(item, str) and item for item in states):
            errors.append(f"$.objects[{index}].lifecycleStates must be an array of non-empty strings")
            states = []
        if not isinstance(transitions, list):
            errors.append(f"$.objects[{index}].transitions must be an array")
            transitions = []
        known_states = set(states)
        for transition_index, transition in enumerate(transitions):
            label = f"$.objects[{index}].transitions[{transition_index}]"
            if not isinstance(transition, dict):
                errors.append(f"{label} must be an object")
                continue
            for field in ("from", "to", "trigger"):
                if field not in transition:
                    errors.append(f"{label} missing {field}")
            for field in ("from", "to"):
                if transition.get(field) not in known_states:
                    errors.append(f"{label}.{field} references unknown lifecycle state {transition.get(field)}")

    for index, journey in enumerate(data.get("journeys", []) if isinstance(data.get("journeys"), list) else []):
        if isinstance(journey, dict) and journey.get("scenarioId") not in scenario_ids:
            errors.append(f"$.journeys[{index}].scenarioId references unknown {journey.get('scenarioId')}")

    for index, screen in enumerate(data.get("screens", []) if isinstance(data.get("screens"), list) else []):
        if not isinstance(screen, dict):
            continue
        if not screen.get("requirementIds"):
            warnings.append(f"$.screens[{index}] has no requirement coverage")
        if not screen.get("flowIds"):
            warnings.append(f"$.screens[{index}] has no flow coverage")

    for index, record in enumerate(data.get("flows", []) if isinstance(data.get("flows"), list) else []):
        if not isinstance(record, dict):
            continue
        if record.get("scenarioId") not in scenario_ids:
            errors.append(f"$.flows[{index}].scenarioId references unknown {record.get('scenarioId')}")
        nodes = record.get("nodes")
        if not isinstance(nodes, list) or not nodes:
            warnings.append(f"$.flows[{index}].nodes is empty")
            continue
        node_ids = {node.get("id") for node in nodes if isinstance(node, dict)}
        for node_index, node in enumerate(nodes):
            if not isinstance(node, dict):
                errors.append(f"$.flows[{index}].nodes[{node_index}] must be an object")
                continue
            for field in ("id", "type", "description", "next"):
                if field not in node:
                    errors.append(f"$.flows[{index}].nodes[{node_index}] missing {field}")
            if node.get("type") not in NODE_TYPES:
                errors.append(f"$.flows[{index}].nodes[{node_index}].type invalid")
            if not isinstance(node.get("next"), list):
                errors.append(f"$.flows[{index}].nodes[{node_index}].next must be an array")
            if node.get("screenId") is not None and node.get("screenId") not in screen_ids:
                errors.append(f"$.flows[{index}].nodes[{node_index}].screenId references unknown {node.get('screenId')}")
            for next_id in node.get("next", []) if isinstance(node.get("next"), list) else []:
                if next_id not in node_ids:
                    errors.append(f"$.flows[{index}].nodes[{node_index}].next references unknown {next_id}")

    for index, state in enumerate(data.get("stateMatrix", []) if isinstance(data.get("stateMatrix"), list) else []):
        if not isinstance(state, dict):
            continue
        for field in ("availableActions", "ownerIds", "requirementIds"):
            if not isinstance(state.get(field), list):
                errors.append(f"$.stateMatrix[{index}].{field} must be an array")

    must_ids = {
        record.get("id") for record in data.get("requirements", [])
        if isinstance(record, dict) and record.get("priority") == "must"
    }
    traced = {
        record.get("requirementId") for record in data.get("traceability", [])
        if isinstance(record, dict)
    }
    for requirement_id in sorted(must_ids - traced):
        errors.append(f"$.traceability missing must requirement {requirement_id}")

    trace_required = {
        "requirementId", "scenarioIds", "flowIds", "screenIds", "stateIds",
        "acceptanceSignals",
    }
    seen_trace = set()
    for index, record in enumerate(data.get("traceability", []) if isinstance(data.get("traceability"), list) else []):
        label = f"$.traceability[{index}]"
        if not isinstance(record, dict):
            errors.append(f"{label} must be an object")
            continue
        for field in sorted(trace_required - set(record)):
            errors.append(f"{label} missing required key: {field}")
        requirement_id = record.get("requirementId")
        if requirement_id not in req_ids:
            errors.append(f"{label}.requirementId references unknown {requirement_id}")
        elif requirement_id in seen_trace:
            errors.append(f"{label}.requirementId duplicates trace for {requirement_id}")
        seen_trace.add(requirement_id)
        for field, valid in (
            ("scenarioIds", scenario_ids),
            ("flowIds", flow_ids),
            ("screenIds", screen_ids),
            ("stateIds", state_ids),
        ):
            refs = record.get(field, [])
            if not isinstance(refs, list):
                errors.append(f"{label}.{field} must be an array")
                continue
            if requirement_id in must_ids and field in {"scenarioIds", "flowIds", "screenIds"} and not refs:
                errors.append(f"{label}.{field} must not be empty for must requirement {requirement_id}")
            for ref in refs:
                if ref not in valid:
                    errors.append(f"{label}.{field} references unknown {ref}")
        signals = record.get("acceptanceSignals", [])
        if not isinstance(signals, list):
            errors.append(f"{label}.acceptanceSignals must be an array")
        elif requirement_id in must_ids and not signals:
            errors.append(f"{label}.acceptanceSignals must not be empty for must requirement {requirement_id}")

    for message in errors:
        print(f"ERROR: {message}")
    for message in warnings:
        print(f"WARNING: {message}")
    if errors:
        print(f"FAIL: {len(errors)} error(s), {len(warnings)} warning(s)")
        return 1
    print(f"PASS: 0 errors, {len(warnings)} warning(s)")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
