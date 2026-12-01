#!/usr/bin/env python3
"""Validate the static guarantees of a generated prototype runner."""

import argparse
import json
from pathlib import Path


REQUIRED_MARKERS = (
    'data-prototype-runner="mobile-design-os"',
    'id="prototype-data"',
    'id="ui-design-data"',
    'id="design-system-data"',
    'id="phone-screen"',
    'id="mode-toggle"',
    'id="preview-mode-link"',
    'class="preview-access"',
    'id="state-jump"',
    'id="save-failure"',
    'id="index-failure"',
    'id="permission-denied"',
    'id="delete-failure"',
    'aria-live="polite"',
    'id="draft-text"',
    '@media (prefers-reduced-motion: reduce)',
    'inspect=1',
    'body.preview-mode',
)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--html", required=True, type=Path, help="Generated prototype runner HTML")
    parser.add_argument("--prototype", required=True, type=Path, help="Source prototype.json")
    parser.add_argument("--design-system", type=Path, help="Optional source design-system.json")
    args = parser.parse_args()

    errors = []
    try:
        markup = args.html.read_text(encoding="utf-8")
        prototype = json.loads(args.prototype.read_text(encoding="utf-8"))
        design_system = json.loads(args.design_system.read_text(encoding="utf-8")) if args.design_system else {}
    except (OSError, json.JSONDecodeError) as exc:
        print(f"ERROR: {exc}")
        return 1

    visual_lock = design_system.get("visualLock") if isinstance(design_system, dict) else None
    if not isinstance(visual_lock, dict) or visual_lock.get("status") != "locked":
        errors.append("runner requires a locked user-selected visualLock")
    else:
        if visual_lock.get("selectionSource") not in {"user", "user-delegated"}:
            errors.append("visualLock.selectionSource must record an explicit user choice")
        for field in ("directionId", "styleFamily", "themeVariant"):
            if not isinstance(visual_lock.get(field), str) or not visual_lock.get(field).strip():
                errors.append(f"visualLock.{field} must be non-empty")
            elif visual_lock[field] not in markup:
                errors.append(f"visual lock value is not embedded in runner: {field}={visual_lock[field]}")
        if not isinstance(visual_lock.get("referenceIds"), list) or not visual_lock.get("referenceIds"):
            errors.append("visualLock.referenceIds must be a non-empty array")
        if not isinstance(visual_lock.get("themeTokens"), dict) or not visual_lock.get("themeTokens"):
            errors.append("visualLock.themeTokens must be a non-empty object")

    for marker in REQUIRED_MARKERS:
        if marker not in markup:
            errors.append(f"missing runner marker: {marker}")
    unresolved_markers = ("__PRODUCT__", "__PROTOTYPE_DATA__", "__UI_DATA__")
    if any(marker in markup for marker in unresolved_markers):
        errors.append("unresolved template marker remains in generated runner")
    placeholder_terms = ("T" + "ODO", "PLACEHOLDER")
    if any(term in markup for term in placeholder_terms):
        errors.append("placeholder text remains in generated runner")
    if len(markup.encode("utf-8")) > 1024 * 1024:
        errors.append("generated runner exceeds 1 MB")
    for node in prototype.get("nodes", []):
        if node.get("id") not in markup:
            errors.append(f"node ID is not embedded in runner: {node.get('id')}")
    for transition in prototype.get("transitions", []):
        if transition.get("id") not in markup:
            errors.append(f"transition ID is not embedded in runner: {transition.get('id')}")
    for token in design_system.get("tokens", []):
        value = token.get("value")
        if isinstance(value, str) and value.startswith("#") and value not in markup:
            errors.append(f"design token value is not embedded in runner: {token.get('role')}={value}")
    theme_tokens = visual_lock.get("themeTokens", {}) if isinstance(visual_lock, dict) else {}
    for role, value in theme_tokens.items():
        if isinstance(value, str) and value.strip() and value not in markup:
            errors.append(f"visual lock theme token is not embedded in runner: {role}={value}")

    if errors:
        for error in errors:
            print(f"ERROR: {error}")
        print(f"FAIL: {len(errors)} error(s)")
        return 1
    print(f"PASS: prototype runner valid ({len(prototype.get('nodes', []))} nodes, {len(prototype.get('transitions', []))} transitions embedded, preview/inspect modes present)")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
