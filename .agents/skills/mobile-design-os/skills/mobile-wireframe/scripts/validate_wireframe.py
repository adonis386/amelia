#!/usr/bin/env python3
"""Validate a low-fidelity mobile wireframe contract."""

import argparse
import json
from pathlib import Path


def non_empty(value):
    return isinstance(value, str) and bool(value.strip())


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("path")
    parser.add_argument("--source-ux")
    args = parser.parse_args()
    errors = []
    path = Path(args.path)
    try:
        data = json.loads(path.read_text(encoding="utf-8"))
    except (OSError, json.JSONDecodeError) as exc:
        print(f"ERROR: {exc}")
        return 1
    required = {"schemaVersion", "meta", "assumptions", "navigation", "screens", "overlays", "flowFrames", "coverage", "openQuestions"}
    errors.extend(f"missing top-level key: {key}" for key in sorted(required - set(data)))
    if data.get("schemaVersion") != "0.1.0":
        errors.append("schemaVersion must equal 0.1.0")
    meta = data.get("meta", {})
    for key in ("productName", "platform", "sourceUxPath", "wireframeMode"):
        if not non_empty(meta.get(key)):
            errors.append(f"meta.{key} must be non-empty")
    if meta.get("wireframeMode") != "low-fidelity":
        errors.append("meta.wireframeMode must equal low-fidelity")
    screens = data.get("screens", [])
    if not isinstance(screens, list) or not screens:
        errors.append("screens must contain at least one screen")
        screens = screens if isinstance(screens, list) else []
    screen_ids = []
    state_ids = set()
    for index, screen in enumerate(screens):
        if not isinstance(screen, dict):
            errors.append(f"screens[{index}] must be an object")
            continue
        sid = screen.get("sourceScreenId")
        screen_ids.append(sid)
        for key in ("sourceScreenId", "name", "userQuestion", "primaryAction", "entryPoints", "exitPoints", "regions"):
            value = screen.get(key)
            if isinstance(value, list):
                if not value:
                    errors.append(f"screens[{index}].{key} must not be empty")
            elif not non_empty(value):
                errors.append(f"screens[{index}].{key} must be non-empty")
        if not isinstance(screen.get("stateIds"), list) or not screen.get("stateIds"):
            errors.append(f"screens[{index}].stateIds must be a non-empty array")
        else:
            state_ids.update(screen["stateIds"])
        region_ids = []
        for rindex, region in enumerate(screen.get("regions", [])):
            if not isinstance(region, dict):
                errors.append(f"screens[{index}].regions[{rindex}] must be an object")
                continue
            region_ids.append(region.get("id"))
            for key in ("id", "order", "name", "semanticRole", "layoutBehavior", "contentPressure", "stateBehavior"):
                if key == "order":
                    if not isinstance(region.get(key), int) or region[key] < 1:
                        errors.append(f"screens[{index}].regions[{rindex}].order must be a positive integer")
                elif not non_empty(region.get(key)):
                    errors.append(f"screens[{index}].regions[{rindex}].{key} must be non-empty")
        if len(region_ids) != len(set(region_ids)):
            errors.append(f"screen {sid} region IDs must be unique")
    if len(screen_ids) != len(set(screen_ids)):
        errors.append("sourceScreenId values must be unique")
    overlays = data.get("overlays", [])
    overlay_ids = []
    for index, overlay in enumerate(overlays):
        if not isinstance(overlay, dict):
            errors.append(f"overlays[{index}] must be an object")
            continue
        overlay_ids.append(overlay.get("id"))
        for key in ("id", "kind", "trigger", "consequence", "dismissal", "recovery"):
            if not non_empty(overlay.get(key)):
                errors.append(f"overlays[{index}].{key} must be non-empty")
    if len(overlay_ids) != len(set(overlay_ids)):
        errors.append("overlay IDs must be unique")
    for index, frame in enumerate(data.get("flowFrames", [])):
        if not isinstance(frame, dict):
            errors.append(f"flowFrames[{index}] must be an object")
            continue
        for key in ("id", "flowId", "before", "during", "after", "failureRecovery"):
            if not non_empty(frame.get(key)):
                errors.append(f"flowFrames[{index}].{key} must be non-empty")
    for index, coverage in enumerate(data.get("coverage", [])):
        if not isinstance(coverage, dict):
            errors.append(f"coverage[{index}] must be an object")
            continue
        for key in ("sourceScreenId", "requiredStateIds", "coveredStateIds", "acceptanceSignals"):
            if key == "sourceScreenId":
                if coverage.get(key) not in screen_ids:
                    errors.append(f"coverage[{index}].sourceScreenId must reference a screen")
            elif not isinstance(coverage.get(key), list) or not coverage[key]:
                errors.append(f"coverage[{index}].{key} must be a non-empty array")
        if set(coverage.get("requiredStateIds", [])) != set(coverage.get("coveredStateIds", [])):
            errors.append(f"coverage[{index}] required and covered state IDs must match")
    if args.source_ux:
        try:
            ux = json.loads(Path(args.source_ux).read_text(encoding="utf-8"))
            upstream_screens = {screen.get("id") for screen in ux.get("screens", [])}
            upstream_states = {state.get("id") for state in ux.get("stateMatrix", [])}
            if set(screen_ids) != upstream_screens:
                errors.append("wireframe screens must exactly preserve upstream UX screen IDs")
            covered = {state for screen in screens if isinstance(screen, dict) for state in screen.get("stateIds", [])}
            if not upstream_states.issubset(covered):
                errors.append("wireframe must cover every upstream UX state")
        except (OSError, json.JSONDecodeError) as exc:
            errors.append(f"source UX cannot be read: {exc}")
    if errors:
        for error in errors:
            print(f"ERROR: {error}")
        print(f"FAIL: {len(errors)} error(s)")
        return 1
    print(f"PASS: wireframe valid ({len(screens)} screens, {len(state_ids)} states)")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
