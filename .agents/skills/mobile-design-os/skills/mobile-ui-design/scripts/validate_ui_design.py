#!/usr/bin/env python3
"""Validate mobile UI design structure, references, and upstream coverage."""

import json
import re
import sys
from pathlib import Path


TOP = {"schemaVersion", "meta", "sources", "designThesis", "decisions", "tokens", "foundations", "components", "screens", "overlays", "systemSurfaces", "coverage", "openQuestions", "confidence"}
ARRAYS = {"decisions", "tokens", "components", "screens", "overlays", "systemSurfaces", "coverage", "openQuestions"}
TOKEN_FIELDS = {"id", "role", "value", "valueType", "origin", "sourcePath", "confidence", "notes"}
COMPONENT_FIELDS = {"id", "name", "purpose", "anatomy", "variants", "states", "tokenIds", "contentRules", "accessibility", "platformNotes"}
SCREEN_FIELDS = {"sourceScreenId", "name", "userQuestion", "visualPriority", "layoutRegions", "componentIds", "stateSpecs", "contentExamples", "interactions", "accessibility", "platformVariants", "acceptanceSignals"}
COVERAGE_FIELDS = {"sourceScreenId", "requiredStateIds", "coveredStateIds", "componentIds", "acceptanceSignals"}
PLATFORMS = {"ios", "android", "cross-platform", "unknown"}
VISUAL_MODES = {"refine", "amplify", "replace"}
VISUAL_INTENSITIES = {"restrained", "expressive", "bold", "experimental"}
VISUAL_FIELDS = {
    "mode", "intensity", "productMechanism", "usageScene", "categoryRut",
    "referenceField", "referenceFingerprint", "sharedFrame", "antiConvergence", "antiDefault",
    "candidates", "previewSet", "selectionStatus", "selectionSource", "chosenDirectionId",
    "selectionRationale", "visualLock", "expressionBudget", "delightThesis", "tests"
}
REFERENCE_FIELDS = {"id", "source", "name", "kind", "evidenceStatus", "borrow", "avoid"}
REFERENCE_KINDS = {"native-mobile", "platform-surface", "graphic-tradition", "physical-world", "motion-sensory"}
REFERENCE_EVIDENCE = {"observed", "proposed"}
SELECTION_STATUSES = {"awaiting-user-selection", "user-selected"}
SELECTION_SOURCES = {"pending", "user", "user-delegated"}
SHARED_FRAME_FIELDS = {"screenFlow", "copyAndState", "deviceFrame", "canvas", "density", "primaryAction"}
REFERENCE_FINGERPRINT_FIELDS = {
    "presentationGrammar", "density", "colorHierarchy", "moduleRhythm", "assetIntegration",
    "typeHierarchy", "navigationTreatment", "surfaceDepth", "deviceTreatment", "evidenceIds"
}
ANTI_DEFAULT_FIELDS = {"bannedDefaults", "requiredCarryovers", "fallbackRule"}
VISUAL_LOCK_FIELDS = {"status", "directionId", "selectionSource", "styleFamily", "referenceIds", "themeVariant", "fallbackPolicy"}
CANDIDATE_FIELDS = {
    "id", "name", "styleFamily", "familyEvidence", "referenceIds", "interactionArchetype", "thesis", "nativeStructure",
    "styleSystem", "stateSequence", "visualRole", "posterizationRisk", "risk", "scores"
}
STYLE_SYSTEM_FIELDS = {"palette", "typography", "materials", "composition", "signatureAsset", "themeVariant", "themeTokens"}
STYLE_TEXT_FIELDS = {"palette", "typography", "materials", "composition", "signatureAsset", "themeVariant"}
THEME_TOKEN_FIELDS = {
    "surface-canvas", "surface-raised", "text-primary", "text-secondary", "action-primary",
    "action-on-primary", "border-subtle", "status-success", "status-warning", "text-writing",
    "text-interface", "space-grid", "radius-contained"
}
NATIVE_STRUCTURE_FIELDS = {
    "navigationModel", "primaryAction", "contentHierarchy", "thumbReach",
    "systemSurfaces", "repeatedUse"
}
STATE_SEQUENCE_FIELDS = {"before", "during", "after"}
POSTERIZATION_RISKS = {"low", "medium", "high"}
PREVIEW_FIELDS = {
    "id", "directionId", "model", "imagePath", "promptPath", "standalonePaths", "boardPath",
    "status", "inspected", "notes"
}
PREVIEW_STATUSES = {"generated", "revised"}
SCORE_FIELDS = {
    "taskClarity", "nativeBehavior", "interactionDelight",
    "repeatedUseComfort", "visualIdentity", "feasibility"
}
EXPRESSION_FIELDS = {
    "interactionSignature", "visualSignature", "materialSystem", "motionGrammar",
    "decorativeMotifs", "delightMoment", "restraintRules"
}
MOBILE_TEST_FIELDS = {
    "appLikeness", "thumbReach", "hundredthUse", "stateContinuity",
    "nativeTask", "accessibilityPressure"
}


def load_json(path):
    return json.loads(Path(path).read_text(encoding="utf-8"))


def validate_visual_exploration(value, errors):
    label = "$.visualExploration"
    if not isinstance(value, dict):
        errors.append(f"{label} must be an object")
        return
    for field in sorted(VISUAL_FIELDS - set(value)):
        errors.append(f"{label} missing {field}")
    mode = value.get("mode")
    if mode not in VISUAL_MODES:
        errors.append(f"{label}.mode invalid")
    if value.get("intensity") not in VISUAL_INTENSITIES:
        errors.append(f"{label}.intensity invalid")
    selection_status = value.get("selectionStatus")
    if selection_status not in SELECTION_STATUSES:
        errors.append(f"{label}.selectionStatus invalid")
    if value.get("selectionSource") not in SELECTION_SOURCES:
        errors.append(f"{label}.selectionSource invalid; automatic selection is not allowed")
    for field in ("productMechanism", "usageScene", "categoryRut", "selectionRationale", "delightThesis"):
        if not isinstance(value.get(field), str) or not value.get(field, "").strip():
            errors.append(f"{label}.{field} must be a non-empty string")
    for field in ("referenceField", "antiConvergence", "candidates", "previewSet"):
        if not isinstance(value.get(field), list):
            errors.append(f"{label}.{field} must be an array")

    for field, required_fields in (
        ("sharedFrame", SHARED_FRAME_FIELDS),
        ("referenceFingerprint", REFERENCE_FINGERPRINT_FIELDS),
        ("antiDefault", ANTI_DEFAULT_FIELDS),
        ("visualLock", VISUAL_LOCK_FIELDS),
    ):
        record = value.get(field)
        if not isinstance(record, dict):
            errors.append(f"{label}.{field} must be an object")
            continue
        for required in sorted(required_fields - set(record)):
            errors.append(f"{label}.{field} missing {required}")

    shared_frame = value.get("sharedFrame") if isinstance(value.get("sharedFrame"), dict) else {}
    for field in SHARED_FRAME_FIELDS - {"screenFlow"}:
        if not isinstance(shared_frame.get(field), str) or not shared_frame.get(field, "").strip():
            errors.append(f"{label}.sharedFrame.{field} must be a non-empty string")
    if not isinstance(shared_frame.get("screenFlow"), list) or len(shared_frame.get("screenFlow", [])) < 3:
        errors.append(f"{label}.sharedFrame.screenFlow must contain the same 3-screen comparison flow")
    else:
        for index, screen in enumerate(shared_frame["screenFlow"]):
            if not isinstance(screen, str) or not screen.strip():
                errors.append(f"{label}.sharedFrame.screenFlow[{index}] must be a non-empty string")

    fingerprint = value.get("referenceFingerprint") if isinstance(value.get("referenceFingerprint"), dict) else {}
    for field in REFERENCE_FINGERPRINT_FIELDS - {"evidenceIds"}:
        if not isinstance(fingerprint.get(field), str) or not fingerprint.get(field, "").strip():
            errors.append(f"{label}.referenceFingerprint.{field} must be a non-empty string")
    if not isinstance(fingerprint.get("evidenceIds"), list) or not fingerprint.get("evidenceIds"):
        errors.append(f"{label}.referenceFingerprint.evidenceIds must be a non-empty array")

    anti_default = value.get("antiDefault") if isinstance(value.get("antiDefault"), dict) else {}
    for field in ("bannedDefaults", "requiredCarryovers"):
        if not isinstance(anti_default.get(field), list) or not anti_default.get(field):
            errors.append(f"{label}.antiDefault.{field} must be a non-empty array")
        elif any(not isinstance(item, str) or not item.strip() for item in anti_default[field]):
            errors.append(f"{label}.antiDefault.{field} items must be non-empty strings")
    if not isinstance(anti_default.get("fallbackRule"), str) or not anti_default.get("fallbackRule", "").strip():
        errors.append(f"{label}.antiDefault.fallbackRule must be a non-empty string")

    references = value.get("referenceField", []) if isinstance(value.get("referenceField"), list) else []
    minimum_references = 3 if mode == "refine" else 5
    if len(references) < minimum_references:
        errors.append(f"{label}.referenceField requires at least {minimum_references} record(s) for mode {mode}")
    reference_ids, native_reference_count = set(), 0
    has_native_mobile = False
    for index, reference in enumerate(references):
        item_label = f"{label}.referenceField[{index}]"
        if not isinstance(reference, dict):
            errors.append(f"{item_label} must be an object")
            continue
        for field in sorted(REFERENCE_FIELDS - set(reference)):
            errors.append(f"{item_label} missing {field}")
        reference_id = reference.get("id")
        if not isinstance(reference_id, str) or not re.fullmatch(r"RF\d+", reference_id):
            errors.append(f"{item_label}.id must match RF\\d+")
        elif reference_id in reference_ids:
            errors.append(f"{item_label}.id duplicates {reference_id}")
        else:
            reference_ids.add(reference_id)
        for field in ("source", "name", "borrow", "avoid"):
            if not isinstance(reference.get(field), str) or not reference.get(field, "").strip():
                errors.append(f"{item_label}.{field} must be a non-empty string")
        kind = reference.get("kind")
        if kind not in REFERENCE_KINDS:
            errors.append(f"{item_label}.kind invalid")
        if reference.get("evidenceStatus") not in REFERENCE_EVIDENCE:
            errors.append(f"{item_label}.evidenceStatus invalid")
        if kind in {"native-mobile", "platform-surface"}:
            native_reference_count += 1
        if kind == "native-mobile":
            has_native_mobile = True
    if references and native_reference_count * 5 < len(references) * 3:
        errors.append(f"{label}.referenceField must contain at least 60% native-mobile or platform-surface records")
    if references and not has_native_mobile:
        errors.append(f"{label}.referenceField must contain at least one native-mobile record")

    visual_lock = value.get("visualLock") if isinstance(value.get("visualLock"), dict) else {}
    if visual_lock.get("status") not in {"locked", "unlocked"}:
        errors.append(f"{label}.visualLock.status must be locked or unlocked")
    if visual_lock.get("selectionSource") not in SELECTION_SOURCES:
        errors.append(f"{label}.visualLock.selectionSource invalid")
    for field in ("directionId", "styleFamily", "themeVariant", "fallbackPolicy"):
        if not isinstance(visual_lock.get(field), str) or not visual_lock.get(field, "").strip():
            errors.append(f"{label}.visualLock.{field} must be a non-empty string")
    lock_reference_ids = visual_lock.get("referenceIds")
    if not isinstance(lock_reference_ids, list) or not lock_reference_ids:
        errors.append(f"{label}.visualLock.referenceIds must be a non-empty array")
    elif any(reference_id not in reference_ids for reference_id in lock_reference_ids):
        errors.append(f"{label}.visualLock.referenceIds must reference known referenceField IDs")

    if selection_status == "awaiting-user-selection":
        if value.get("selectionSource") != "pending":
            errors.append(f"{label}.selectionSource must be pending before the user chooses a direction")
        if visual_lock.get("status") != "unlocked":
            errors.append(f"{label}.visualLock.status must be unlocked before the user chooses a direction")
        if value.get("chosenDirectionId") not in {None, "", "pending"}:
            errors.append(f"{label}.chosenDirectionId must be empty before the user chooses a direction")
    elif selection_status == "user-selected":
        if value.get("selectionSource") not in {"user", "user-delegated"}:
            errors.append(f"{label}.selectionSource must record an explicit user choice")
        if visual_lock.get("status") != "locked":
            errors.append(f"{label}.visualLock.status must be locked after the user chooses a direction")
        if visual_lock.get("selectionSource") != value.get("selectionSource"):
            errors.append(f"{label}.visualLock.selectionSource must match selectionSource")
    if isinstance(fingerprint.get("evidenceIds"), list):
        if any(reference_id not in reference_ids for reference_id in fingerprint["evidenceIds"]):
            errors.append(f"{label}.referenceFingerprint.evidenceIds must reference known referenceField IDs")

    anti_convergence = value.get("antiConvergence", []) if isinstance(value.get("antiConvergence"), list) else []
    if not anti_convergence:
        errors.append(f"{label}.antiConvergence must contain at least one rejected pattern")
    for index, pattern in enumerate(anti_convergence):
        if not isinstance(pattern, str) or not pattern.strip():
            errors.append(f"{label}.antiConvergence[{index}] must be a non-empty string")

    candidates = value.get("candidates", []) if isinstance(value.get("candidates"), list) else []
    if len(candidates) != 3:
        errors.append(f"{label}.candidates must contain exactly 3 comparable style directions")
    candidate_ids, candidate_by_id, style_signatures = set(), {}, []
    for index, candidate in enumerate(candidates):
        item_label = f"{label}.candidates[{index}]"
        if not isinstance(candidate, dict):
            errors.append(f"{item_label} must be an object")
            continue
        for field in sorted(CANDIDATE_FIELDS - set(candidate)):
            errors.append(f"{item_label} missing {field}")
        candidate_id = candidate.get("id")
        if not isinstance(candidate_id, str) or not re.fullmatch(r"VD\d+", candidate_id):
            errors.append(f"{item_label}.id must match VD\\d+")
        elif candidate_id in candidate_ids:
            errors.append(f"{item_label}.id duplicates {candidate_id}")
        else:
            candidate_ids.add(candidate_id)
            candidate_by_id[candidate_id] = candidate
        for field in ("name", "styleFamily", "familyEvidence", "interactionArchetype", "thesis", "visualRole", "risk"):
            if not isinstance(candidate.get(field), str) or not candidate.get(field, "").strip():
                errors.append(f"{item_label}.{field} must be a non-empty string")
        candidate_reference_ids = candidate.get("referenceIds")
        if not isinstance(candidate_reference_ids, list) or not candidate_reference_ids:
            errors.append(f"{item_label}.referenceIds must be a non-empty array")
        elif any(reference_id not in reference_ids for reference_id in candidate_reference_ids):
            errors.append(f"{item_label}.referenceIds must reference known referenceField IDs")
        style_system = candidate.get("styleSystem")
        if not isinstance(style_system, dict):
            errors.append(f"{item_label}.styleSystem must be an object")
        else:
            for field in sorted(STYLE_SYSTEM_FIELDS - set(style_system)):
                errors.append(f"{item_label}.styleSystem missing {field}")
            if all(isinstance(style_system.get(field), str) and style_system.get(field, "").strip() for field in STYLE_TEXT_FIELDS):
                theme_tokens = style_system.get("themeTokens")
                if isinstance(theme_tokens, dict):
                    style_signatures.append(tuple([
                        *(style_system[field].strip().casefold() for field in sorted(STYLE_TEXT_FIELDS)),
                        json.dumps(theme_tokens, ensure_ascii=False, sort_keys=True),
                    ]))
            for field in STYLE_TEXT_FIELDS:
                if not isinstance(style_system.get(field), str) or not style_system.get(field, "").strip():
                    errors.append(f"{item_label}.styleSystem.{field} must be a non-empty string")
            theme_tokens = style_system.get("themeTokens")
            if not isinstance(theme_tokens, dict):
                errors.append(f"{item_label}.styleSystem.themeTokens must be an object")
            else:
                for token_field in sorted(THEME_TOKEN_FIELDS - set(theme_tokens)):
                    errors.append(f"{item_label}.styleSystem.themeTokens missing {token_field}")
                for token_field in THEME_TOKEN_FIELDS:
                    token_value = theme_tokens.get(token_field)
                    if not isinstance(token_value, str) or not token_value.strip():
                        errors.append(f"{item_label}.styleSystem.themeTokens.{token_field} must be a non-empty string")
        native_structure = candidate.get("nativeStructure")
        if not isinstance(native_structure, dict):
            errors.append(f"{item_label}.nativeStructure must be an object")
        else:
            for field in sorted(NATIVE_STRUCTURE_FIELDS - set(native_structure)):
                errors.append(f"{item_label}.nativeStructure missing {field}")
            for field in NATIVE_STRUCTURE_FIELDS:
                if not isinstance(native_structure.get(field), str) or not native_structure.get(field, "").strip():
                    errors.append(f"{item_label}.nativeStructure.{field} must be a non-empty string")
        state_sequence = candidate.get("stateSequence")
        if not isinstance(state_sequence, dict):
            errors.append(f"{item_label}.stateSequence must be an object")
        else:
            for field in sorted(STATE_SEQUENCE_FIELDS - set(state_sequence)):
                errors.append(f"{item_label}.stateSequence missing {field}")
            for field in STATE_SEQUENCE_FIELDS:
                if not isinstance(state_sequence.get(field), str) or not state_sequence.get(field, "").strip():
                    errors.append(f"{item_label}.stateSequence.{field} must be a non-empty string")
        if candidate.get("posterizationRisk") not in POSTERIZATION_RISKS:
            errors.append(f"{item_label}.posterizationRisk invalid")
        elif candidate.get("posterizationRisk") == "high":
            errors.append(f"{item_label}.posterizationRisk must be low or medium before preview presentation")
        scores = candidate.get("scores")
        if not isinstance(scores, dict):
            errors.append(f"{item_label}.scores must be an object")
        else:
            for field in sorted(SCORE_FIELDS - set(scores)):
                errors.append(f"{item_label}.scores missing {field}")
            for field in SCORE_FIELDS:
                score = scores.get(field)
                if not isinstance(score, int) or isinstance(score, bool) or not 1 <= score <= 5:
                    errors.append(f"{item_label}.scores.{field} must be an integer from 1 to 5")
            scores_are_valid = all(
                isinstance(scores.get(field), int)
                and not isinstance(scores.get(field), bool)
                and 1 <= scores.get(field) <= 5
                for field in SCORE_FIELDS
            )
            if scores_are_valid:
                for field in ("taskClarity", "nativeBehavior", "repeatedUseComfort"):
                    if scores[field] < 3:
                        errors.append(f"{item_label}.scores.{field} must be at least 3 for a preview direction")

    if len(style_signatures) == 3 and len(set(style_signatures)) != 3:
        errors.append(f"{label}.candidates must use three distinct style systems")

    preview_set = value.get("previewSet", []) if isinstance(value.get("previewSet"), list) else []
    if len(preview_set) != 3:
        errors.append(f"{label}.previewSet must contain exactly 3 ImageGen 2 preview records")
    preview_ids, preview_direction_ids = set(), set()
    for index, preview in enumerate(preview_set):
        item_label = f"{label}.previewSet[{index}]"
        if not isinstance(preview, dict):
            errors.append(f"{item_label} must be an object")
            continue
        for field in sorted(PREVIEW_FIELDS - set(preview)):
            errors.append(f"{item_label} missing {field}")
        preview_id = preview.get("id")
        if not isinstance(preview_id, str) or not re.fullmatch(r"PR\d+", preview_id):
            errors.append(f"{item_label}.id must match PR\\d+")
        elif preview_id in preview_ids:
            errors.append(f"{item_label}.id duplicates {preview_id}")
        else:
            preview_ids.add(preview_id)
        direction_id = preview.get("directionId")
        if direction_id not in candidate_ids:
            errors.append(f"{item_label}.directionId references unknown {direction_id}")
        else:
            if direction_id in preview_direction_ids:
                errors.append(f"{item_label}.directionId duplicates {direction_id}")
            preview_direction_ids.add(direction_id)
        if preview.get("model") != "imagegen2":
            errors.append(f"{item_label}.model must equal imagegen2")
        for field in ("imagePath", "promptPath", "boardPath", "notes"):
            if not isinstance(preview.get(field), str) or not preview.get(field, "").strip():
                errors.append(f"{item_label}.{field} must be a non-empty string")
        standalone_paths = preview.get("standalonePaths")
        if not isinstance(standalone_paths, list) or not standalone_paths:
            errors.append(f"{item_label}.standalonePaths must be a non-empty array")
        elif any(not isinstance(path, str) or not path.strip() for path in standalone_paths):
            errors.append(f"{item_label}.standalonePaths items must be non-empty strings")
        if preview.get("status") not in PREVIEW_STATUSES:
            errors.append(f"{item_label}.status invalid")
        if preview.get("inspected") is not True:
            errors.append(f"{item_label}.inspected must be true")
    if preview_direction_ids != candidate_ids:
        errors.append(f"{label}.previewSet must map one preview to each candidate direction")

    chosen = value.get("chosenDirectionId")
    if selection_status == "user-selected":
        if chosen not in candidate_ids:
            errors.append(f"{label}.chosenDirectionId references unknown {chosen}")
        else:
            chosen_candidate = candidate_by_id[chosen]
            chosen_scores = chosen_candidate.get("scores")
            if chosen_candidate.get("posterizationRisk") == "high":
                errors.append(f"{label}.chosenDirectionId cannot select a high-posterization-risk candidate")
            if isinstance(chosen_scores, dict):
                delight_minimum = 3 if value.get("intensity") == "restrained" else 4
                chosen_gates = {
                    "taskClarity": 4,
                    "nativeBehavior": 4,
                    "interactionDelight": delight_minimum,
                    "repeatedUseComfort": 4,
                }
                chosen_scores_are_valid = all(
                    isinstance(chosen_scores.get(field), int)
                    and not isinstance(chosen_scores.get(field), bool)
                    and 1 <= chosen_scores.get(field) <= 5
                    for field in SCORE_FIELDS
                )
                if chosen_scores_are_valid:
                    for field, minimum_score in chosen_gates.items():
                        if chosen_scores[field] < minimum_score:
                            errors.append(f"{label}.chosenDirectionId requires {field} >= {minimum_score}")
            if visual_lock.get("directionId") != chosen:
                errors.append(f"{label}.visualLock.directionId must match chosenDirectionId")
            if chosen in candidate_by_id and visual_lock.get("styleFamily") != candidate_by_id[chosen].get("styleFamily"):
                errors.append(f"{label}.visualLock.styleFamily must match the chosen candidate")
            chosen_reference_ids = set(candidate_by_id.get(chosen, {}).get("referenceIds", []))
            if set(visual_lock.get("referenceIds", [])) != chosen_reference_ids:
                errors.append(f"{label}.visualLock.referenceIds must match the chosen candidate evidence")

    expression = value.get("expressionBudget")
    if not isinstance(expression, dict):
        errors.append(f"{label}.expressionBudget must be an object")
    else:
        for field in sorted(EXPRESSION_FIELDS - set(expression)):
            errors.append(f"{label}.expressionBudget missing {field}")
        for field in (
            "interactionSignature", "visualSignature", "materialSystem", "motionGrammar",
            "delightMoment", "restraintRules"
        ):
            if not isinstance(expression.get(field), str) or not expression.get(field, "").strip():
                errors.append(f"{label}.expressionBudget.{field} must be a non-empty string")
        motifs = expression.get("decorativeMotifs")
        if not isinstance(motifs, list):
            errors.append(f"{label}.expressionBudget.decorativeMotifs must be an array")
        elif len(motifs) > 2:
            errors.append(f"{label}.expressionBudget.decorativeMotifs must contain at most 2 items")

    tests = value.get("tests")
    if not isinstance(tests, dict):
        errors.append(f"{label}.tests must be an object")
    else:
        for field in sorted(MOBILE_TEST_FIELDS - set(tests)):
            errors.append(f"{label}.tests missing {field}")
        for field in MOBILE_TEST_FIELDS:
            if not isinstance(tests.get(field), str) or not tests.get(field, "").strip():
                errors.append(f"{label}.tests.{field} must be a non-empty string")


def main():
    if len(sys.argv) != 2:
        print("Usage: validate_ui_design.py <ui-design.json>")
        return 2
    try:
        data = load_json(sys.argv[1])
    except (OSError, json.JSONDecodeError) as exc:
        print(f"ERROR: {exc}")
        return 1
    errors, warnings = [], []
    if data.get("schemaVersion") != "0.1.0":
        errors.append("$.schemaVersion must equal 0.1.0")
    for key in sorted(TOP - set(data)):
        errors.append(f"$ missing required key: {key}")
    for key in ARRAYS:
        if not isinstance(data.get(key), list):
            errors.append(f"$.{key} must be an array")
    meta = data.get("meta", {})
    if not isinstance(meta, dict):
        errors.append("$.meta must be an object")
    else:
        for field in ("productName", "platform", "generatedAt"):
            if field not in meta:
                errors.append(f"$.meta missing {field}")
        if meta.get("platform") not in PLATFORMS:
            errors.append("$.meta.platform invalid")

    if "visualExploration" in data:
        validate_visual_exploration(data.get("visualExploration"), errors)

    token_ids, component_ids, screen_ids = set(), set(), set()
    screen_state_specs = {}
    for index, record in enumerate(data.get("tokens", [])):
        label = f"$.tokens[{index}]"
        if not isinstance(record, dict):
            errors.append(f"{label} must be an object")
            continue
        for field in sorted(TOKEN_FIELDS - set(record)):
            errors.append(f"{label} missing {field}")
        token_id = record.get("id")
        if not isinstance(token_id, str) or not re.fullmatch(r"T\d+", token_id):
            errors.append(f"{label}.id must match T\\d+")
        elif token_id in token_ids:
            errors.append(f"{label}.id duplicates {token_id}")
        token_ids.add(token_id)
        if record.get("origin") not in {"inherited", "specified", "estimated"}:
            errors.append(f"{label}.origin must be inherited, specified, or estimated")

    for index, record in enumerate(data.get("components", [])):
        label = f"$.components[{index}]"
        if not isinstance(record, dict):
            errors.append(f"{label} must be an object")
            continue
        for field in sorted(COMPONENT_FIELDS - set(record)):
            errors.append(f"{label} missing {field}")
        component_id = record.get("id")
        if not isinstance(component_id, str) or not re.fullmatch(r"C\d+", component_id):
            errors.append(f"{label}.id must match C\\d+")
        elif component_id in component_ids:
            errors.append(f"{label}.id duplicates {component_id}")
        component_ids.add(component_id)
        for field in ("anatomy", "variants", "states", "tokenIds"):
            if not isinstance(record.get(field), list):
                errors.append(f"{label}.{field} must be an array")
        for token_id in record.get("tokenIds", []) if isinstance(record.get("tokenIds"), list) else []:
            if token_id not in token_ids:
                errors.append(f"{label}.tokenIds references unknown {token_id}")

    for index, record in enumerate(data.get("screens", [])):
        label = f"$.screens[{index}]"
        if not isinstance(record, dict):
            errors.append(f"{label} must be an object")
            continue
        for field in sorted(SCREEN_FIELDS - set(record)):
            errors.append(f"{label} missing {field}")
        screen_id = record.get("sourceScreenId")
        if not isinstance(screen_id, str) or not re.fullmatch(r"S\d+", screen_id):
            errors.append(f"{label}.sourceScreenId must match S\\d+")
        elif screen_id in screen_ids:
            errors.append(f"{label}.sourceScreenId duplicates {screen_id}")
        screen_ids.add(screen_id)
        state_specs = record.get("stateSpecs", [])
        if not isinstance(state_specs, list):
            errors.append(f"{label}.stateSpecs must be an array")
            screen_state_specs[screen_id] = set()
        else:
            state_spec_ids = set()
            for state_index, state_spec in enumerate(state_specs):
                state_label = f"{label}.stateSpecs[{state_index}]"
                if not isinstance(state_spec, dict):
                    errors.append(f"{state_label} must be an object")
                    continue
                for field in ("stateId", "changes", "actions", "feedback"):
                    if field not in state_spec:
                        errors.append(f"{state_label} missing {field}")
                if not isinstance(state_spec.get("actions"), list):
                    errors.append(f"{state_label}.actions must be an array")
                for field in ("changes", "feedback"):
                    if not isinstance(state_spec.get(field), str) or not state_spec.get(field).strip():
                        errors.append(f"{state_label}.{field} must be a non-empty string")
                state_id = state_spec.get("stateId")
                if state_id in state_spec_ids:
                    errors.append(f"{state_label}.stateId duplicates {state_id}")
                state_spec_ids.add(state_id)
            screen_state_specs[screen_id] = state_spec_ids
        for field in ("visualPriority", "layoutRegions", "componentIds", "contentExamples", "interactions", "acceptanceSignals"):
            if not isinstance(record.get(field), list):
                errors.append(f"{label}.{field} must be an array")
        if not isinstance(record.get("platformVariants"), dict):
            errors.append(f"{label}.platformVariants must be an object")
        for component_id in record.get("componentIds", []) if isinstance(record.get("componentIds"), list) else []:
            if component_id not in component_ids:
                errors.append(f"{label}.componentIds references unknown {component_id}")

    coverage_ids = set()
    for index, record in enumerate(data.get("coverage", [])):
        label = f"$.coverage[{index}]"
        if not isinstance(record, dict):
            errors.append(f"{label} must be an object")
            continue
        for field in sorted(COVERAGE_FIELDS - set(record)):
            errors.append(f"{label} missing {field}")
        screen_id = record.get("sourceScreenId")
        if screen_id not in screen_ids:
            errors.append(f"{label}.sourceScreenId references unknown {screen_id}")
        elif screen_id in coverage_ids:
            errors.append(f"{label}.sourceScreenId duplicates coverage for {screen_id}")
        coverage_ids.add(screen_id)
        required = set(record.get("requiredStateIds", [])) if isinstance(record.get("requiredStateIds"), list) else set()
        covered = set(record.get("coveredStateIds", [])) if isinstance(record.get("coveredStateIds"), list) else set()
        for field in ("requiredStateIds", "coveredStateIds", "componentIds", "acceptanceSignals"):
            if not isinstance(record.get(field), list):
                errors.append(f"{label}.{field} must be an array")
        for state_id in sorted(required - covered):
            errors.append(f"{label} does not cover required state {state_id}")
        state_specs = screen_state_specs.get(screen_id, set())
        for state_id in sorted(covered - state_specs):
            errors.append(f"{label} claims covered state {state_id} but the screen has no stateSpec")
        for state_id in sorted(state_specs - covered):
            errors.append(f"{label} omits screen stateSpec {state_id} from coveredStateIds")
        for component_id in record.get("componentIds", []) if isinstance(record.get("componentIds"), list) else []:
            if component_id not in component_ids:
                errors.append(f"{label}.componentIds references unknown {component_id}")
        if not record.get("acceptanceSignals"):
            warnings.append(f"{label} has no acceptance signals")

    for screen_id in sorted(screen_ids - coverage_ids):
        errors.append(f"$.coverage missing screen {screen_id}")

    sources = data.get("sources", {})
    ux_path = sources.get("uxArchitecture", {}).get("path") if isinstance(sources, dict) else None
    if ux_path and Path(ux_path).exists():
        try:
            upstream = load_json(ux_path)
            upstream_screens = {item.get("id") for item in upstream.get("screens", []) if isinstance(item, dict)}
            upstream_screen_states = {
                item.get("id"): set(item.get("stateIds", []))
                for item in upstream.get("screens", [])
                if isinstance(item, dict)
            }
            if upstream_screens != screen_ids:
                for screen_id in sorted(upstream_screens - screen_ids):
                    errors.append(f"$.screens missing upstream screen {screen_id}")
                for screen_id in sorted(screen_ids - upstream_screens):
                    errors.append(f"$.screens contains unknown upstream screen {screen_id}")
            upstream_states = {item.get("id") for item in upstream.get("stateMatrix", []) if isinstance(item, dict)}
            for index, record in enumerate(data.get("coverage", [])):
                for state_id in record.get("requiredStateIds", []) if isinstance(record, dict) else []:
                    if state_id not in upstream_states:
                        errors.append(f"$.coverage[{index}].requiredStateIds references unknown upstream state {state_id}")
                if isinstance(record, dict):
                    screen_id = record.get("sourceScreenId")
                    declared = set(record.get("requiredStateIds", []))
                    upstream_required = upstream_screen_states.get(screen_id, set())
                    for state_id in sorted(upstream_required - declared):
                        errors.append(f"$.coverage[{index}] missing upstream-assigned state {state_id} for {screen_id}")
                    for state_id in sorted(declared - upstream_required):
                        errors.append(f"$.coverage[{index}] adds state {state_id} not assigned to upstream screen {screen_id}")
        except (OSError, json.JSONDecodeError) as exc:
            warnings.append(f"Could not validate upstream UX architecture: {exc}")
    elif ux_path:
        warnings.append(f"Upstream UX architecture not accessible: {ux_path}")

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
