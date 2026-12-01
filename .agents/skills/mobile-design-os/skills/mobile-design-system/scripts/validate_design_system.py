#!/usr/bin/env python3
"""Validate a standalone mobile design-system contract."""

import argparse
import json
from pathlib import Path


CONFIDENCE = {"high", "medium", "low", "unknown"}
ORIGINS = {"inherited", "specified", "estimated"}
LAYERS = {"primitive", "semantic", "component"}


def non_empty(value):
    return isinstance(value, str) and bool(value.strip())


VISUAL_LOCK_FIELDS = {"status", "directionId", "selectionSource", "styleFamily", "referenceIds", "themeVariant", "themeTokens", "fallbackPolicy"}
VISUAL_LOCK_SOURCES = {"user", "user-delegated"}


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("path")
    parser.add_argument("--source-ui")
    args = parser.parse_args()
    errors = []
    try:
        data = json.loads(Path(args.path).read_text(encoding="utf-8"))
    except (OSError, json.JSONDecodeError) as exc:
        print(f"ERROR: {exc}")
        return 1
    required = {"schemaVersion", "meta", "thesis", "foundations", "tokens", "components", "themes", "platformVariants", "governance", "coverage", "openQuestions"}
    errors.extend(f"missing top-level key: {key}" for key in sorted(required - set(data)))
    if data.get("schemaVersion") != "0.1.0":
        errors.append("schemaVersion must equal 0.1.0")
    meta = data.get("meta", {})
    for key in ("productName", "platform", "systemMode", "confidence"):
        if not non_empty(meta.get(key)):
            errors.append(f"meta.{key} must be non-empty")
    if meta.get("confidence") not in CONFIDENCE:
        errors.append("meta.confidence is invalid")
    if not non_empty(data.get("thesis")):
        errors.append("thesis must be non-empty")
    visual_lock = data.get("visualLock")
    if visual_lock is not None:
        if not isinstance(visual_lock, dict):
            errors.append("visualLock must be an object")
        else:
            for key in sorted(VISUAL_LOCK_FIELDS - set(visual_lock)):
                errors.append(f"visualLock.{key} is required")
            if visual_lock.get("status") != "locked":
                errors.append("visualLock.status must be locked for a downstream design system")
            if visual_lock.get("selectionSource") not in VISUAL_LOCK_SOURCES:
                errors.append("visualLock.selectionSource must record an explicit user choice")
            for key in ("directionId", "styleFamily", "themeVariant", "fallbackPolicy"):
                if not non_empty(visual_lock.get(key)):
                    errors.append(f"visualLock.{key} must be non-empty")
            if not isinstance(visual_lock.get("referenceIds"), list) or not visual_lock.get("referenceIds"):
                errors.append("visualLock.referenceIds must be a non-empty array")
            if not isinstance(visual_lock.get("themeTokens"), dict) or not visual_lock.get("themeTokens"):
                errors.append("visualLock.themeTokens must be a non-empty object")
    foundations = data.get("foundations", {})
    for key in ("color", "typography", "spacing", "shape", "elevation", "iconography", "motion", "content", "accessibility"):
        if not non_empty(foundations.get(key)):
            errors.append(f"foundations.{key} must be non-empty")
    tokens = data.get("tokens", [])
    token_ids = []
    for index, token in enumerate(tokens):
        if not isinstance(token, dict):
            errors.append(f"tokens[{index}] must be an object")
            continue
        token_ids.append(token.get("id"))
        for key in ("id", "role", "value", "valueType", "sourcePath", "usage"):
            if not non_empty(token.get(key)):
                errors.append(f"tokens[{index}].{key} must be non-empty")
        if token.get("layer") not in LAYERS:
            errors.append(f"tokens[{index}].layer is invalid")
        if token.get("origin") not in ORIGINS:
            errors.append(f"tokens[{index}].origin is invalid")
        if token.get("confidence") not in CONFIDENCE:
            errors.append(f"tokens[{index}].confidence is invalid")
    if len(token_ids) != len(set(token_ids)):
        errors.append("token IDs must be unique")
    known_tokens = set(token_ids)
    component_ids = []
    for index, component in enumerate(data.get("components", [])):
        if not isinstance(component, dict):
            errors.append(f"components[{index}] must be an object")
            continue
        component_ids.append(component.get("id"))
        for key in ("id", "name", "purpose", "anatomy", "variants", "states", "tokenIds", "contentRules", "accessibility", "platformVariants"):
            value = component.get(key)
            if isinstance(value, list):
                if not value:
                    errors.append(f"components[{index}].{key} must not be empty")
            elif not non_empty(value):
                errors.append(f"components[{index}].{key} must be non-empty")
        if isinstance(component.get("tokenIds"), list):
            for token_id in component["tokenIds"]:
                if token_id not in known_tokens:
                    errors.append(f"components[{index}] references unknown token {token_id}")
    if len(component_ids) != len(set(component_ids)):
        errors.append("component IDs must be unique")
    for index, theme in enumerate(data.get("themes", [])):
        if not isinstance(theme, dict):
            errors.append(f"themes[{index}] must be an object")
            continue
        for key in ("id", "name", "mode", "tokenOverrides"):
            if key == "tokenOverrides":
                if not isinstance(theme.get(key), dict):
                    errors.append(f"themes[{index}].tokenOverrides must be an object")
            elif not non_empty(theme.get(key)):
                errors.append(f"themes[{index}].{key} must be non-empty")
        for token_id in theme.get("tokenOverrides", {}):
            if token_id not in known_tokens:
                errors.append(f"themes[{index}] references unknown token {token_id}")
    for index, variant in enumerate(data.get("platformVariants", [])):
        if not isinstance(variant, dict):
            errors.append(f"platformVariants[{index}] must be an object")
            continue
        for key in ("id", "platform", "area", "behavior", "verification"):
            if not non_empty(variant.get(key)):
                errors.append(f"platformVariants[{index}].{key} must be non-empty")
    governance = data.get("governance", {})
    for key in ("naming", "deprecation", "owner", "reviewCadence"):
        if not non_empty(governance.get(key)):
            errors.append(f"governance.{key} must be non-empty")
    coverage = data.get("coverage", [])
    if not coverage:
        errors.append("coverage must contain at least one screen record")
    for index, record in enumerate(coverage):
        if not isinstance(record, dict):
            errors.append(f"coverage[{index}] must be an object")
            continue
        for key in ("screenId", "tokenIds", "componentIds", "acceptanceSignals"):
            if key == "screenId":
                if not non_empty(record.get(key)):
                    errors.append(f"coverage[{index}].screenId must be non-empty")
            elif not isinstance(record.get(key), list) or not record[key]:
                errors.append(f"coverage[{index}].{key} must be a non-empty array")
        for token_id in record.get("tokenIds", []):
            if token_id not in known_tokens:
                errors.append(f"coverage[{index}] references unknown token {token_id}")
        for component_id in record.get("componentIds", []):
            if component_id not in component_ids:
                errors.append(f"coverage[{index}] references unknown component {component_id}")
    if args.source_ui:
        try:
            ui = json.loads(Path(args.source_ui).read_text(encoding="utf-8"))
            upstream_tokens = {token.get("id") for token in ui.get("tokens", [])}
            upstream_components = {component.get("id") for component in ui.get("components", [])}
            if not upstream_tokens.issubset(known_tokens):
                errors.append("design system must define every upstream UI token")
            if not upstream_components.issubset(set(component_ids)):
                errors.append("design system must define every upstream UI component")
            exploration = ui.get("visualExploration")
            if isinstance(exploration, dict):
                source_lock = exploration.get("visualLock")
                if not isinstance(source_lock, dict) or source_lock.get("status") != "locked":
                    errors.append("source UI has no locked visual direction; downstream design system is blocked")
                elif not isinstance(visual_lock, dict):
                    errors.append("design system is missing visualLock from source UI")
                else:
                    for key in ("directionId", "selectionSource", "styleFamily", "themeVariant"):
                        if visual_lock.get(key) != source_lock.get(key):
                            errors.append(f"visualLock.{key} does not match source UI visual lock")
                    if set(visual_lock.get("referenceIds", [])) != set(source_lock.get("referenceIds", [])):
                        errors.append("visualLock.referenceIds do not match source UI visual lock")
                    chosen_id = source_lock.get("directionId")
                    chosen = next(
                        (
                            candidate
                            for candidate in exploration.get("candidates", [])
                            if isinstance(candidate, dict) and candidate.get("id") == chosen_id
                        ),
                        None,
                    )
                    expected_theme_tokens = (
                        chosen.get("styleSystem", {}).get("themeTokens")
                        if isinstance(chosen, dict) and isinstance(chosen.get("styleSystem"), dict)
                        else None
                    )
                    if not isinstance(expected_theme_tokens, dict) or not expected_theme_tokens:
                        errors.append("source UI chosen direction has no themeTokens for downstream handoff")
                    elif visual_lock.get("themeTokens") != expected_theme_tokens:
                        errors.append("visualLock.themeTokens do not exactly match the chosen UI direction")
        except (OSError, json.JSONDecodeError) as exc:
            errors.append(f"source UI cannot be read: {exc}")
    if errors:
        for error in errors:
            print(f"ERROR: {error}")
        print(f"FAIL: {len(errors)} error(s)")
        return 1
    print(f"PASS: design system valid ({len(token_ids)} tokens, {len(component_ids)} components)")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
