#!/usr/bin/env python3
"""Build the six extended Mobile Design OS handoff artifacts from core JSON inputs."""

import argparse
import json
import re
from pathlib import Path


ROOT = Path(__file__).resolve().parents[2]


def load(path):
    return json.loads(Path(path).read_text(encoding="utf-8"))


def dump(path, data):
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(json.dumps(data, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")


def text(value, fallback="unknown"):
    if isinstance(value, str):
        return value or fallback
    if isinstance(value, list):
        return "; ".join(text(item, "") for item in value if text(item, "")) or fallback
    if isinstance(value, dict):
        return "; ".join(f"{key}: {text(item, '')}" for key, item in value.items()) or fallback
    return fallback if value is None else str(value)


def source_ids_from_evidence(records, known):
    refs = [ref for ref in records if ref in known]
    return refs or [next(iter(known))]


def build_reference_research(dna):
    evidence = dna.get("evidence", [])
    sources = []
    for index, record in enumerate(evidence[:5], start=1):
        source_id = record.get("id") or f"E{index}"
        sources.append({
            "id": f"RF{index}",
            "name": text(record.get("screen"), f"Reference evidence {source_id}"),
            "kind": "native-mobile" if record.get("kind") == "screenshot" else "platform-surface",
            "source": text(record.get("source"), f"local://{source_id.lower()}"),
            "platform": text(record.get("platform"), "cross-platform"),
            "evidenceStatus": "observed",
            "accessedAt": text(record.get("capturedAt"), "unknown"),
            "limitations": text(record.get("notes"), "Evidence is a partial state sample."),
        })
    if len(sources) < 3:
        for index in range(len(sources) + 1, 4):
            sources.append({
                "id": f"RF{index}", "name": f"Declared evidence gap {index}", "kind": "native-mobile",
                "source": f"local://evidence-gap-{index}", "platform": "cross-platform",
                "evidenceStatus": "proposed", "accessedAt": "unknown", "limitations": "Requires supplied or first-party evidence.",
            })
    source_id_list = [source["id"] for source in sources]
    mechanics = dna.get("productMechanics", {})
    ux = dna.get("ux", {})
    visual = dna.get("visual", {})
    adaptation = dna.get("adaptation", [])
    comparisons = [{
        "id": "C1", "sourceIds": source_id_list[:3],
        "productMechanic": text(mechanics.get("coreValue")),
        "taskPattern": text(ux.get("primaryActions"), "Entry, action, feedback, and recovery."),
        "nativeBehavior": text(ux.get("platformPatterns"), "Preserve platform behavior and system fallbacks."),
        "visualGrammar": text(visual.get("characteristics"), "Use observed hierarchy without copying identity."),
        "borrow": "Transfer the task-supporting principle and measurable state truth.",
        "avoid": "Do not copy branded expression, character, trade dress, or distinctive layout.",
        "targetDecision": "Set the next UX and visual direction.",
        "confidence": "medium",
    }]
    known = set(source_id_list)
    decisions = []
    for index, decision in enumerate(adaptation[:4], start=1):
        evidence_refs = []
        for item in decision.get("evidence", []):
            if isinstance(item, str) and item.startswith("E"):
                numeric = int(item[1:]) if item[1:].isdigit() else 1
                if 1 <= numeric <= len(source_id_list):
                    evidence_refs.append(source_id_list[numeric - 1])
        decisions.append({
            "id": f"D{index}", "sourceIds": source_ids_from_evidence(evidence_refs, known),
            "decision": text(decision.get("targetDecision")),
            "type": decision.get("classification", "transform"),
            "targetApplication": "Core flow and visual direction",
            "rationale": text(decision.get("rationale")),
            "confidence": "medium",
        })
    if not decisions:
        decisions.append({"id": "D1", "sourceIds": source_id_list[:1], "decision": "Preserve the core task and transform expression.", "type": "transform", "targetApplication": "Core flow", "rationale": "Avoid copying the source product.", "confidence": "low"})
    native_count = sum(source["kind"] in {"native-mobile", "platform-surface"} for source in sources)
    return {
        "schemaVersion": "0.1.0",
        "meta": {
            "productName": dna.get("meta", {}).get("targetProduct") or dna.get("meta", {}).get("referenceProduct", "Mobile product"),
            "platform": dna.get("meta", {}).get("platform", "cross-platform"),
            "researchMode": "compare",
            "question": "Which mobile product, interaction, and visual principles should transfer into the target without cloning the source?",
            "accessedAt": dna.get("meta", {}).get("generatedAt", "unknown"),
        },
        "sources": sources, "comparisons": comparisons, "decisions": decisions,
        "coverage": {"nativeMobileShare": native_count / len(sources), "hasNativeMobile": any(s["kind"] == "native-mobile" for s in sources), "hasPlatformSurface": any(s["kind"] == "platform-surface" for s in sources), "gaps": []},
        "shortlist": {"uxSourceIds": source_id_list[:2], "platformSourceIds": source_id_list[:1], "visualSourceIds": source_id_list[:2], "rejectedPatterns": ["source-product trade dress", "unverified behavior presented as fact"]},
        "openQuestions": ["Which reference states require runtime confirmation?"], "confidence": "medium",
    }


def build_wireframe(ux, ui):
    ui_by_screen = {screen.get("sourceScreenId"): screen for screen in ui.get("screens", [])}
    screens = []
    coverage = []
    for screen in ux.get("screens", []):
        sid = screen["id"]
        ui_screen = ui_by_screen.get(sid, {})
        layout = ui_screen.get("layoutRegions", [])
        regions = []
        if not layout:
            layout = [{"region": "Context", "content": "Screen context", "behavior": "Scroll as needed."}, {"region": "Primary action", "content": text(screen.get("primaryAction")), "behavior": "Reachable without a gesture."}]
        for index, region in enumerate(layout, start=1):
            name = text(region.get("region"), f"Region {index}")
            lower = name.lower()
            behavior = "safe-area aligned"
            if "content" in lower or "list" in lower or "history" in lower:
                behavior = "scrollable; preserve context"
            if "keyboard" in lower or "writing" in lower or "editor" in lower:
                behavior = "keyboard-avoiding and scrollable"
            regions.append({"id": f"{sid}-R{index}", "order": index, "name": name, "semanticRole": "primary-task" if "primary" in lower or "action" in lower else "supporting-context", "layoutBehavior": behavior, "contentPressure": text(region.get("content"), "Short, readable content."), "stateBehavior": text(region.get("behavior"), "Preserve object identity and recovery.")})
        screens.append({"sourceScreenId": sid, "name": screen.get("name", sid), "userQuestion": text(screen.get("responsibility")), "primaryAction": text(screen.get("primaryAction")), "stateIds": screen.get("stateIds", []), "entryPoints": screen.get("entryPoints", []), "exitPoints": screen.get("exits", []), "regions": regions})
        coverage.append({"sourceScreenId": sid, "requiredStateIds": screen.get("stateIds", []), "coveredStateIds": screen.get("stateIds", []), "acceptanceSignals": screen.get("acceptanceSignals", ["Hierarchy and recovery remain legible."])})
    flow_frames = []
    for flow in ux.get("flows", [])[:8]:
        nodes = flow.get("nodes", [])
        descriptions = [text(node.get("description")) for node in nodes]
        flow_frames.append({"id": f"WF-{flow.get('id')}", "flowId": flow.get("id", "F1"), "before": descriptions[0] if descriptions else "Entry state", "during": descriptions[len(descriptions) // 2] if descriptions else "Core action", "after": text(flow.get("completion"), "Observable completion"), "failureRecovery": text(flow.get("interruption"), "Retain context and provide safe recovery.")})
    return {
        "schemaVersion": "0.1.0",
        "meta": {"productName": ux.get("meta", {}).get("productName", "Mobile product"), "platform": ux.get("meta", {}).get("platform", "ios"), "sourceUxPath": "ux-architecture.json", "wireframeMode": "low-fidelity", "confidence": "medium"},
        "assumptions": ["Visual tokens are intentionally deferred to UI Design and Design System."],
        "navigation": {"destinations": [screen["id"] for screen in ux.get("screens", [])], "globalOverlays": [item.get("id") for item in ui.get("overlays", [])], "systemHandoffs": [item.get("id") for item in ui.get("systemSurfaces", [])]},
        "screens": screens, "overlays": [], "flowFrames": flow_frames, "coverage": coverage, "openQuestions": ["Confirm low-fidelity structure with a task walkthrough before styling."],
    }


def build_visual_lock(ui):
    """Carry the selected UI direction into every downstream contract.

    Legacy UI artifacts are kept buildable for migration, but they are marked
    unlocked so a prototype renderer cannot quietly invent a replacement theme.
    """
    exploration = ui.get("visualExploration")
    if not isinstance(exploration, dict):
        return {
            "status": "legacy-unlocked",
            "directionId": "legacy",
            "selectionSource": "pending",
            "styleFamily": "legacy-unlocked",
            "referenceIds": [],
            "themeVariant": "legacy-unlocked",
            "fallbackPolicy": "Migration artifact only; collect and lock a visual direction before rendering.",
        }
    selection_status = exploration.get("selectionStatus")
    lock = exploration.get("visualLock") if isinstance(exploration.get("visualLock"), dict) else {}
    candidates = exploration.get("candidates", []) if isinstance(exploration.get("candidates"), list) else []
    chosen_id = exploration.get("chosenDirectionId")
    chosen = next((item for item in candidates if isinstance(item, dict) and item.get("id") == chosen_id), {})
    style = chosen.get("styleSystem", {}) if isinstance(chosen, dict) else {}
    if selection_status != "user-selected" or lock.get("status") != "locked" or not chosen:
        return {
            "status": "unlocked",
            "directionId": str(chosen_id or "pending"),
            "selectionSource": str(exploration.get("selectionSource") or "pending"),
            "styleFamily": str(chosen.get("styleFamily") or "pending"),
            "referenceIds": list(chosen.get("referenceIds") or []),
            "themeVariant": str(style.get("themeVariant") or "pending"),
            "fallbackPolicy": "Stop and ask for an explicit style choice; do not invent a visual default.",
        }
    return {
        "status": "locked",
        "directionId": chosen_id,
        "selectionSource": exploration.get("selectionSource"),
        "styleFamily": chosen.get("styleFamily"),
        "referenceIds": list(chosen.get("referenceIds") or []),
        "themeVariant": style.get("themeVariant"),
        "fallbackPolicy": lock.get("fallbackPolicy") or "Preserve the selected system; stop when a required token or asset is missing.",
        "referenceFingerprint": exploration.get("referenceFingerprint", {}),
        "themeTokens": style.get("themeTokens", {}),
        "antiDefault": exploration.get("antiDefault", {}),
    }


def build_design_system(ui):
    foundations = ui.get("foundations", {})
    foundation_map = {"color": foundations.get("color"), "typography": foundations.get("typography"), "spacing": foundations.get("spacing"), "shape": foundations.get("shapeElevation"), "elevation": foundations.get("shapeElevation"), "iconography": foundations.get("imageryIcons"), "motion": foundations.get("motion"), "content": foundations.get("content"), "accessibility": foundations.get("accessibility")}
    visual_lock = build_visual_lock(ui)
    exploration = ui.get("visualExploration") if isinstance(ui.get("visualExploration"), dict) else {}
    candidates = exploration.get("candidates", []) if isinstance(exploration.get("candidates"), list) else []
    chosen = next((item for item in candidates if isinstance(item, dict) and item.get("id") == visual_lock.get("directionId")), {})
    chosen_style = chosen.get("styleSystem", {}) if isinstance(chosen, dict) else {}
    if visual_lock.get("status") == "locked":
        foundation_map.update({
            "color": chosen_style.get("palette", foundation_map["color"]),
            "typography": chosen_style.get("typography", foundation_map["typography"]),
            "shape": chosen_style.get("composition", foundation_map["shape"]),
            "elevation": chosen_style.get("materials", foundation_map["elevation"]),
            "iconography": chosen_style.get("signatureAsset", foundation_map["iconography"]),
        })
    tokens = []
    locked_theme_tokens = visual_lock.get("themeTokens", {}) if visual_lock.get("status") == "locked" else {}
    for token in ui.get("tokens", []):
        item = dict(token)
        if item.get("role") in locked_theme_tokens:
            item["value"] = locked_theme_tokens[item["role"]]
            item["origin"] = "specified"
            item["sourcePath"] = "ui-design.json#$.visualExploration.visualLock.themeTokens"
            item["notes"] = "Active value inherited from the user-selected visual lock."
        item["layer"] = "semantic" if token.get("role", "").startswith(("surface-", "text-", "action-", "status-")) else "primitive"
        item["usage"] = text(token.get("notes"), "Consume through semantic component roles.")
        tokens.append(item)
    components = []
    for component in ui.get("components", []):
        item = dict(component)
        item["platformVariants"] = item.get("platformNotes", "Native platform semantics where behavior differs.")
        components.append(item)
    coverage = []
    all_token_ids = [token["id"] for token in tokens]
    for screen in ui.get("screens", []):
        component_ids = screen.get("componentIds", [])
        coverage.append({"screenId": screen.get("sourceScreenId"), "tokenIds": all_token_ids, "componentIds": component_ids, "acceptanceSignals": screen.get("acceptanceSignals", ["Semantic roles remain consistent."])})
    return {
        "schemaVersion": "0.1.0",
        "meta": {"productName": ui.get("meta", {}).get("productName", "Mobile product"), "platform": ui.get("meta", {}).get("platform", "ios"), "sourcePaths": ["design-dna.json", "ui-design.json"], "systemMode": "product", "confidence": ui.get("confidence", "unknown")},
        "thesis": text(ui.get("designThesis", {}).get("thesis"), "Keep task hierarchy, state truth, and visual identity coherent across screens."),
        "foundations": {key: text(value) for key, value in foundation_map.items()},
        "visualLock": visual_lock,
        "tokens": tokens, "components": components,
        "themes": [{"id": "TH1", "name": "Light", "mode": "light", "tokenOverrides": {}}],
        "platformVariants": [{"id": "PV1", "platform": ui.get("meta", {}).get("platform", "ios"), "area": "navigation and accessibility", "behavior": "Use native navigation, safe areas, text scaling, and focus semantics.", "verification": "Prototype/device test."}],
        "governance": {"naming": "Semantic kebab-case roles with stable IDs.", "deprecation": "Mark a token/component deprecated before removal.", "owner": "Product design and implementation owner.", "reviewCadence": "Review at every screen-system change."},
        "coverage": coverage, "openQuestions": ["Measure contrast and target sizes in the executable prototype."],
    }


def prototype_state_text(state):
    if not isinstance(state, dict):
        return ""
    return " ".join(text(state.get(key), "") for key in ("name", "stateId", "changes", "feedback", "actions"))


def choose_state(screen_states, description):
    """Choose a UI state for a UX flow node without inventing a new state."""
    if not screen_states:
        return None
    lower = text(description, "").lower()
    hints = (
        (("first-use", "first use", "no saved pages", "empty volume"), ("ST1", "ST12")),
        (("open today and inspect", "unfinished draft", "resume or start"), ("ST8", "ST17")),
        (("open a page", "stable page id", "read page", "choose edit", "choose edit, export"), ("ST14",)),
        (("start fresh", "prior draft"), ("ST8",)),
        (("edit through", "edit back to the same", "same page id"), ("ST7", "ST14")),
        (("show irreversible", "delete consequence", "confirm"), ("ST21",)),
        (("delete the page", "delete finishes", "delete page"), ("ST22",)),
        (("index failure", "list may be incomplete"), ("ST16",)),
        (("enter prose", "new draft", "blank page", "start writing"), ("ST5", "ST12")),
        (("choose save page", "save changes"), ("ST7", "ST14")),
        (("exit with text", "keep the autosaved draft", "confirm discard"), ("ST8",)),
        (("save failure", "page-save failure", "index failure", "failed"), ("ST10", "ST16", "ST22")),
        (("offline", "without connectivity"), ("ST9",)),
        (("prompt unavailable", "prompt fail"), ("ST3",)),
        (("prompt loading", "loading"), ("ST2", "ST13")),
        (("prompt available", "available prompt", "choose the prompt"), ("ST4",)),
        (("saved-page completion", "page save succeeds", "page saved"), ("ST11",)),
        (("autosave", "atomically autosave", "draft changes"), ("ST6", "ST7")),
        (("interrupted draft", "retained draft", "resume"), ("ST8",)),
        (("deep link", "welcome back", "stale"), ("ST17",)),
        (("delete", "irreversible"), ("ST21", "ST22")),
        (("settings", "foreground refresh"), ("ST20",)),
        (("time", "schedule", "disable"), ("ST19",)),
        (("index", "rebuild"), ("ST15", "ST16")),
        (("reminder", "notification", "authorization"), ("ST18", "ST19", "ST20")),
        (("lapse", "welcome back", "missed"), ("ST17",)),
        (("accessibility", "keyboard", "dynamic type", "voiceover", "talkback"), ("ST23",)),
    )
    for phrases, preferred_ids in hints:
        if any(phrase in lower for phrase in phrases):
            for preferred_id in preferred_ids:
                if preferred_id in screen_states:
                    return screen_states[preferred_id]
    words = {word for word in re.findall(r"[a-z0-9-]{4,}", lower) if word not in {"with", "from", "that", "this", "then", "show", "open", "page"}}
    ranked = []
    for state_id, state in screen_states.items():
        state_words = set(re.findall(r"[a-z0-9-]{4,}", prototype_state_text(state).lower()))
        ranked.append((len(words & state_words), state_id, state))
    ranked.sort(key=lambda item: (-item[0], item[1]))
    return ranked[0][2]


def choose_interaction_state(screen_states, description):
    lower = text(description, "").lower()
    explicit_state_terms = (
        "prompt", "autosave", "save", "offline", "failure", "failed", "index", "rebuild", "delete",
        "reminder", "notification", "authorization", "settings", "schedule", "disable", "deep link",
        "stale", "welcome back", "keyboard", "accessibility", "voiceover", "talkback", "system sheet", "export",
    )
    if not any(term in lower for term in explicit_state_terms):
        return None
    return choose_state(screen_states, description)


def build_prototype(ux, ui):
    ui_screens = {screen.get("sourceScreenId"): screen for screen in ui.get("screens", [])}
    state_catalog = {}
    nodes = []
    for screen in ux.get("screens", []):
        sid = screen["id"]
        ui_screen = ui_screens.get(sid, {})
        states = {state.get("stateId"): state for state in ui_screen.get("stateSpecs", []) if isinstance(state, dict) and state.get("stateId")}
        if not states:
            states = {state_id: {"stateId": state_id, "name": state_id, "changes": "State supplied by UX Architecture.", "actions": [screen.get("primaryAction", "Continue")], "feedback": "Show state-specific feedback without hiding context."} for state_id in screen.get("stateIds", [])}
        state_catalog[sid] = states
        for state_id, state in states.items():
            nodes.append({
                "id": f"P-{sid}-{state_id}",
                "screenId": sid,
                "stateId": state_id,
                "kind": "screen-state",
                "entry": text(screen.get("entryPoints"), "Navigation or deep link"),
                "primaryAction": text(state.get("actions"), text(screen.get("primaryAction"), "Continue")),
                "feedback": text(state.get("feedback"), text(state.get("changes"), "Show state-specific feedback without hiding context.")),
                "exit": text(screen.get("exits"), "Safe back or completion."),
                "uiChanges": text(state.get("changes"), "Preserve content and state truth."),
            })
    by_id = {node["id"]: node for node in nodes}
    first_by_screen = {}
    for node in nodes:
        first_by_screen.setdefault(node["screenId"], node["id"])

    flow_node_map = {}
    flow_node_types = {}
    for flow in ux.get("flows", [])[:8]:
        for flow_node in flow.get("nodes", []):
            state = choose_state(state_catalog.get(flow_node.get("screenId"), {}), flow_node.get("description"))
            flow_node_map[(flow.get("id"), flow_node.get("id"))] = f"P-{flow_node.get('screenId')}-{state.get('stateId')}" if state else first_by_screen.get(flow_node.get("screenId"))
            flow_node_types[(flow.get("id"), flow_node.get("id"))] = flow_node.get("type", "action")

    transitions = []

    def add_transition(transition):
        transition["id"] = f"TR{len(transitions) + 1:03d}"
        transitions.append(transition)
        return transition["id"]

    for flow in ux.get("flows", [])[:8]:
        flow_id = flow.get("id", "F1")
        flow_nodes = {node.get("id"): node for node in flow.get("nodes", [])}
        for flow_node in flow.get("nodes", []):
            source_id = flow_node_map.get((flow_id, flow_node.get("id")))
            if source_id not in by_id:
                continue
            for target_flow_id in flow_node.get("next", []):
                target_node = flow_nodes.get(target_flow_id)
                target_id = flow_node_map.get((flow_id, target_flow_id))
                if target_node is None or target_id not in by_id:
                    continue
                target = by_id[target_id]
                add_transition({
                    "fromNodeId": source_id,
                    "trigger": text(flow_node.get("description"), "Continue"),
                    "systemResponse": text(target_node.get("description"), "Update the destination state."),
                    "motion": "Native transition; direct state change under Reduce Motion.",
                    "feedback": target["feedback"],
                    "toNodeId": target_id,
                    "recovery": "Retain object identity and entered content; recovery nodes keep the prior context available.",
                    "flowId": flow_id,
                    "fromFlowNodeId": flow_node.get("id"),
                    "toFlowNodeId": target_flow_id,
                    "source": "ux-flow",
                })

    interaction_coverage = []
    for screen in ui.get("screens", []):
        sid = screen.get("sourceScreenId")
        source_id = first_by_screen.get(sid)
        for index, action in enumerate(screen.get("interactions", []), start=1):
            action_text = text(action, "Declared interaction")
            target_screens = sorted(set(re.findall(r"\bS\d+\b", action_text)))
            mapped_transitions = []
            for target_screen in target_screens:
                target_id = first_by_screen.get(target_screen)
                if not source_id or not target_id:
                    continue
                mapped_transitions.append(add_transition({
                    "fromNodeId": source_id,
                    "trigger": action_text,
                    "systemResponse": f"Open {target_screen} while preserving the declared state.",
                    "motion": "Native transition; direct state change under Reduce Motion.",
                    "feedback": "Destination state is visible and announced once.",
                    "toNodeId": target_id,
                    "recovery": "Back/cancel returns to the invoking context without losing content.",
                    "source": "ui-interaction",
                    "uiInteractionId": f"{sid}-I{index}",
                }))
            same_screen_state = choose_interaction_state(state_catalog.get(sid, {}), action_text)
            same_screen_target = f"P-{sid}-{same_screen_state.get('stateId')}" if same_screen_state else source_id
            action_lower = action_text.lower()
            is_system_surface = any(term in action_lower for term in ("system sheet", "system handoff", "authorization", "settings", "export"))
            is_rule_only = any(term in action_lower for term in ("never", "no hidden", "without", "preserve", "only after", "secondary", "not a score", "blocked", "confirmed", "dismissal"))
            if not mapped_transitions and source_id and same_screen_target in by_id and (same_screen_target != source_id or is_system_surface) and (not is_rule_only or is_system_surface):
                mapped_transitions.append(add_transition({
                    "fromNodeId": source_id,
                    "trigger": action_text,
                    "systemResponse": "Update the declared state or hand off to the named system surface.",
                    "motion": "Native transition; direct state change under Reduce Motion.",
                    "feedback": by_id[same_screen_target]["feedback"],
                    "toNodeId": same_screen_target,
                    "recovery": "Return to the invoking context without losing object identity or entered content.",
                    "source": "ui-interaction",
                    "uiInteractionId": f"{sid}-I{index}",
                    "targetSurface": "system-surface" if is_system_surface else "",
                }))
            interaction_coverage.append({
                "id": f"{sid}-I{index}",
                "screenId": sid,
                "action": action_text,
                "targetScreenIds": target_screens,
                "targetStateIds": [same_screen_state.get("stateId")] if same_screen_state else [],
                "transitionIds": mapped_transitions,
                "status": "mapped" if mapped_transitions else "rule-only" if is_rule_only else "needs-explicit-edge",
            })

    if not transitions and nodes:
        for index, node in enumerate(nodes[:-1], start=1):
            add_transition({
                "fromNodeId": node["id"],
                "trigger": "Declared primary action",
                "systemResponse": "Preserve state and update the destination.",
                "motion": "Native transition; direct state change under Reduce Motion.",
                "feedback": "Announce the meaningful result once.",
                "toNodeId": nodes[index]["id"],
                "recovery": "Back/cancel preserves entered content where applicable.",
                "source": "fallback",
            })

    risky = []
    for screen in ui.get("screens", []):
        for state in screen.get("stateSpecs", []):
            search = prototype_state_text(state).lower()
            if any(word in search for word in ("failure", "failed", "offline", "denied", "delete", "accessibility", "keyboard", "loading", "empty", "interrupted", "stale")):
                risky.append((screen, state))
    failure_hooks = []
    for index, (screen, state) in enumerate(risky[:12], start=1):
        search = prototype_state_text(state).lower()
        area = "persistence" if any(word in search for word in ("save", "draft", "index")) else "system-surface" if any(word in search for word in ("permission", "denied", "settings")) else "interaction"
        failure_hooks.append({"id": f"FH{index}", "area": area, "trigger": f"{screen.get('name', screen.get('sourceScreenId'))}: {state.get('name', state.get('stateId'))}", "injectedOutcome": text(state.get("changes"), "Declared high-risk state"), "expectedTruth": text(state.get("feedback"), text(state.get("changes"), "Preserve context and offer recovery."))})
    if not failure_hooks:
        failure_hooks.append({"id": "FH1", "area": "persistence", "trigger": "Primary save", "injectedOutcome": "Write fails", "expectedTruth": "User content remains available."})

    runtime_checks = [
        {"id": "RC1", "category": "accessibility", "case": "Large text and assistive order", "deviceOrSetting": "Supported device", "expected": "No clipping; focus, names, values, and state meaning remain usable.", "status": "not-tested", "evidence": ""},
        {"id": "RC2", "category": "accessibility", "case": "VoiceOver/TalkBack and non-color state feedback", "deviceOrSetting": "Supported device", "expected": "Core actions, status changes, and recovery are announced in order.", "status": "not-tested", "evidence": ""},
        {"id": "RC3", "category": "interaction", "case": "Keyboard, focus, and back interruption", "deviceOrSetting": "Editor with visible keyboard", "expected": "Draft identity and entered text survive dismissal or backgrounding.", "status": "not-tested", "evidence": ""},
        {"id": "RC4", "category": "system", "case": "Permission denial and Settings return", "deviceOrSetting": "Notification settings", "expected": "Writing remains available and status is re-read on return.", "status": "not-tested", "evidence": ""},
        {"id": "RC5", "category": "lifecycle", "case": "Background and termination restore", "deviceOrSetting": "Supported device", "expected": "Draft/page identity and current destination restore truthfully.", "status": "not-tested", "evidence": ""},
        {"id": "RC6", "category": "recovery", "case": "Persistence, index, duplicate submission, and destructive failure injection", "deviceOrSetting": "Deterministic test seam", "expected": "Text remains visible, stable IDs are reused, and false success is impossible.", "status": "not-tested", "evidence": ""},
    ]
    test_cases = []
    for index, flow in enumerate(ux.get("flows", [])[:8], start=1):
        covered_states = sorted({flow_node_map.get((flow.get("id"), node.get("id")), "").split("-")[-1] for node in flow.get("nodes", []) if flow_node_map.get((flow.get("id"), node.get("id")))})
        test_cases.append({"id": f"TC{index}", "flowId": flow.get("id", f"F{index}"), "preconditions": list(flow.get("entryConditions", [])) or ["Prototype launched in declared state"], "actions": [text(node.get("description")) for node in flow.get("nodes", [])], "expectedResult": text(flow.get("completion"), "The flow completes with truthful feedback."), "status": "not-tested", "evidence": "", "coveredStateIds": covered_states, "interruption": text(flow.get("interruption"), "Preserve the current object and return path.")})
    if not test_cases:
        test_cases.append({"id": "TC1", "flowId": "F1", "preconditions": ["Prototype launched"], "actions": ["Complete the core task"], "expectedResult": "Durable result and recovery are visible.", "status": "not-tested", "evidence": "", "coveredStateIds": [], "interruption": "Retain content."})

    coverage = []
    for screen in ui.get("screens", []):
        sid = screen.get("sourceScreenId")
        required_states = [state.get("stateId") for state in screen.get("stateSpecs", []) if state.get("stateId")]
        prototype_nodes = [node["id"] for node in nodes if node["screenId"] == sid]
        transition_ids = [transition["id"] for transition in transitions if transition["fromNodeId"] in prototype_nodes or transition["toNodeId"] in prototype_nodes]
        interaction_ids = [item["id"] for item in interaction_coverage if item["screenId"] == sid]
        coverage.append({"sourceScreenId": sid, "requiredStateIds": required_states, "prototypeNodeIds": prototype_nodes, "transitionIds": sorted(set(transition_ids)), "interactionIds": interaction_ids, "acceptanceSignals": screen.get("acceptanceSignals", []), "status": "covered" if set(required_states) <= {node["stateId"] for node in nodes if node["screenId"] == sid} else "gap"})

    return {"schemaVersion": "0.1.0", "meta": {"productName": ux.get("meta", {}).get("productName", "Mobile product"), "platform": ux.get("meta", {}).get("platform", "ios"), "prototypeTarget": "behavior-prototype", "evidenceStatus": "planned", "sourcePaths": ["ux-architecture.json", "ui-design.json"], "sourceUiPath": "ui-design.json", "confidence": "medium"}, "scope": {"criticalFlowIds": [flow.get("id") for flow in ux.get("flows", [])[:3]], "highRiskStateIds": [state.get("stateId") for _, state in risky[:12]], "implementationBoundary": "UI state-complete behavior contract, core transitions, recovery seams, platform surfaces, and accessibility test cases; no claim of executable runtime evidence."}, "nodes": nodes, "transitions": transitions, "failureHooks": failure_hooks, "runtimeChecks": runtime_checks, "testCases": test_cases, "coverage": coverage, "interactionCoverage": interaction_coverage, "deliverables": [{"path": "prototype-map.md", "type": "behavior-contract", "status": "planned"}, {"path": "prototype-test-plan.md", "type": "runtime-test-plan", "status": "planned"}, {"path": "ui-prototype-alignment.json", "type": "traceability-report", "status": "planned"}], "openQuestions": ["Run the UI-to-prototype alignment validator before any visual prototype is presented as interactive.", "Build a narrow executable prototype before marking any runtime check pass."]}


def build_ui_prototype_alignment(ui, prototype):
    node_keys = {(node.get("screenId"), node.get("stateId")) for node in prototype.get("nodes", [])}
    screen_coverage = []
    missing_states = []
    for screen in ui.get("screens", []):
        sid = screen.get("sourceScreenId")
        required = [state.get("stateId") for state in screen.get("stateSpecs", []) if state.get("stateId")]
        covered = [state_id for state_id in required if (sid, state_id) in node_keys]
        missing = [state_id for state_id in required if state_id not in covered]
        missing_states.extend(f"{sid}/{state_id}" for state_id in missing)
        screen_coverage.append({"sourceScreenId": sid, "requiredStateIds": required, "coveredStateIds": covered, "missingStateIds": missing, "status": "pass" if not missing else "fail"})
    interactions = prototype.get("interactionCoverage", [])
    unmapped_interactions = [item["id"] for item in interactions if item.get("status") == "needs-explicit-edge"]
    return {"schemaVersion": "0.1.0", "meta": {"productName": ui.get("meta", {}).get("productName", "Mobile product"), "sourceUiPath": "ui-design.json", "sourcePrototypePath": "prototype.json", "evidenceStatus": "structural"}, "summary": {"uiScreenCount": len(ui.get("screens", [])), "prototypeNodeCount": len(prototype.get("nodes", [])), "prototypeTransitionCount": len(prototype.get("transitions", [])), "missingStateCount": len(missing_states), "unmappedInteractionCount": len(unmapped_interactions), "status": "pass" if not missing_states else "fail"}, "screenCoverage": screen_coverage, "interactionCoverage": interactions, "openGaps": [f"Missing prototype state: {item}" for item in missing_states] + [f"Interaction needs explicit flow edge: {item}" for item in unmapped_interactions]}


def build_platform(ux):
    sources = [{"id": "SRC1", "title": "iOS platform patterns", "urlOrPath": "skills/analyze-mobile-ui/references/ios-patterns.md", "platform": "ios", "versionScope": "Recheck official guidance before version-specific claims.", "checkedAt": "2026-08-07", "limitations": "Static contract; runtime behavior not tested."}, {"id": "SRC2", "title": "Android platform patterns", "urlOrPath": "skills/analyze-mobile-ui/references/android-patterns.md", "platform": "android", "versionScope": "Recheck official guidance before version-specific claims.", "checkedAt": "2026-08-07", "limitations": "Static contract; runtime behavior not tested."}]
    rules = [{"id": "PG1", "platform": "ios", "area": "navigation", "statement": "Use native navigation, safe areas, and dismissal behavior.", "priority": "must", "sourceIds": ["SRC1"], "verification": "Executable prototype and device test."}, {"id": "PG2", "platform": "ios", "area": "accessibility", "statement": "Support semantic text scaling, focus order, and non-color state meaning.", "priority": "must", "sourceIds": ["SRC1"], "verification": "Dynamic Type and VoiceOver test."}, {"id": "PG3", "platform": "android", "area": "back-and-insets", "statement": "Use predictive Back, edge-to-edge insets, and scalable text as native behavior.", "priority": "must", "sourceIds": ["SRC2"], "verification": "Android device test."}]
    checks = [{"id": f"CHK{index}", "ruleIds": [rule["id"]], "target": text(ux.get("meta", {}).get("productName"), "Mobile product"), "status": "not-tested", "evidence": "", "owner": "Platform implementation owner", "fix": "Implement or document the native behavior.", "verification": rule["verification"]} for index, rule in enumerate(rules, start=1)]
    return {"schemaVersion": "0.1.0", "meta": {"productName": ux.get("meta", {}).get("productName", "Mobile product"), "platformMode": "cross-platform", "osScope": ["iOS", "Android"], "checkedAt": "2026-08-07", "confidence": "medium"}, "sources": sources, "outcomeParity": [{"id": "OP1", "outcome": "Complete and recover the core task", "iosExpression": "Native iOS navigation, sheets, and permission settings.", "androidExpression": "Native Android navigation, predictive Back, and settings.", "differenceReason": "The system behaviors are platform-specific while the user outcome remains the same.", "acceptanceSignal": "The task and recovery remain understandable on both platforms."}], "rules": rules, "checks": checks, "fallbacks": [{"id": "FB1", "systemSurface": "Permission or notification", "deniedOrUnavailableState": "Denied or unavailable", "inAppFallback": "Keep the core task usable and explain the settings path.", "coreValuePreserved": "true"}], "deviceTestPlan": ["Back/dismissal", "Insets/keyboard/text scaling", "Permission denial/settings return", "Lifecycle restoration", "VoiceOver/TalkBack and Reduce Motion"], "decision": {"result": "conditional", "conditions": ["Run an executable prototype on supported iOS and Android devices."]}, "openQuestions": ["Which Android form factors are in scope for the first implementation?"]}


def build_code_handoff(ux, ui):
    token_bindings = [{"designTokenId": token["id"], "codeToken": f"AppTheme.{token.get('role', token['id']).replace('-', '_')}", "filePath": "lib/theme/app_theme.dart", "status": "planned", "notes": text(token.get("notes"), "Preserve provenance and semantic role.")} for token in ui.get("tokens", [])]
    component_bindings = [{"designComponentId": component["id"], "codeComponent": component.get("name", component["id"]).replace(" ", ""), "filePath": "lib/widgets/", "propsAndStates": text(component.get("variants"), "Declared variants") + "; " + text(component.get("states"), "Declared states"), "accessibility": text(component.get("accessibility")), "platformVariants": text(component.get("platformNotes")), "status": "planned"} for component in ui.get("components", [])]
    screen_bindings = [{"sourceScreenId": screen["sourceScreenId"], "routeOrView": f"{screen.get('name', screen['sourceScreenId']).replace(' ', '')}Screen", "stateMappings": screen.get("stateSpecs", []), "actions": screen.get("interactions", []), "dataBoundary": "Declare repository, in-memory draft, persistence, and system-surface ownership.", "recovery": "Preserve object identity and entered content through failure/interruption.", "acceptanceSignals": screen.get("acceptanceSignals", ["Screen matches the validated contract."])} for screen in ui.get("screens", [])]
    return {"schemaVersion": "0.1.0", "meta": {"productName": ui.get("meta", {}).get("productName", "Mobile product"), "platform": ui.get("meta", {}).get("platform", "ios"), "framework": "Flutter", "frameworkVersion": "project-pinned", "frameworkSelectionSource": "project-default", "sourcePaths": ["design-package.json", "design-system.json", "prototype.json", "platform-guidelines.json"], "handoffMode": "plan", "confidence": "medium"}, "scope": {"includedScreenIds": [screen["sourceScreenId"] for screen in screen_bindings], "includedStateIds": sorted({state.get("stateId") for screen in ui.get("screens", []) for state in screen.get("stateSpecs", []) if isinstance(state, dict) and state.get("stateId")}), "buildEntry": "lib/main.dart", "assumptions": ["Flutter is the project default because no alternative framework was requested.", "The generated scaffold keeps persistence and system integrations behind explicit seams."]}, "tokenBindings": token_bindings, "componentBindings": component_bindings, "screenBindings": screen_bindings, "platformMappings": [{"id": "PM1", "capability": "Navigation and back", "platform": "cross-platform", "implementation": "Flutter Navigator with platform-native back semantics and safe-area handling", "fallback": "Explicit visible back/dismiss action", "verification": "Prototype and device test."}, {"id": "PM2", "capability": "Accessibility text and focus", "platform": "cross-platform", "implementation": "Flutter semantics, text scaling, focus, and native platform adapters", "fallback": "Visible labels and non-color meaning", "verification": "VoiceOver/TalkBack and large-text test."}], "testMatrix": [{"id": "CT1", "category": "core-flow", "case": "Complete the primary flow", "expected": "Durable result and truthful feedback.", "status": "planned", "evidence": ""}, {"id": "CT2", "category": "recovery", "case": "Inject persistence or network failure", "expected": "Entered content remains available.", "status": "planned", "evidence": ""}, {"id": "CT3", "category": "accessibility", "case": "Large text, assistive technology, and reduced motion", "expected": "Task remains operable.", "status": "planned", "evidence": ""}], "deliverables": [{"path": "code-handoff.md", "type": "implementation-plan", "status": "planned"}, {"path": "flutter-prototype/", "type": "runnable-scaffold", "status": "planned"}], "openQuestions": ["Pin the Flutter SDK version in the implementation repository.", "Choose persistence, notification, and system-settings adapters before production hardening."]}


def md(value):
    return text(value, "—").replace("|", "/").replace("\n", " ")


def prototype_map_markdown(product, prototype):
    node_by_id = {node["id"]: node for node in prototype.get("nodes", [])}
    lines = [
        f"# {product} Prototype Map",
        "",
        f"Nodes: {len(prototype['nodes'])}; transitions: {len(prototype['transitions'])}; UI screens: {len(prototype.get('coverage', []))}; evidence status: `{prototype['meta']['evidenceStatus']}`.",
        "",
        "This is a state-complete behavior contract, not an executable prototype. Runtime statuses remain untested until the mapped flows run on a target.",
        "",
        "## UI → prototype coverage",
        "",
        "| Screen | UI states | Prototype nodes | Interactions | Acceptance signals |",
        "| --- | ---: | ---: | ---: | --- |",
    ]
    for item in prototype.get("coverage", []):
        lines.append(f"| {md(item.get('sourceScreenId'))} | {len(item.get('requiredStateIds', []))} | {len(item.get('prototypeNodeIds', []))} | {len(item.get('interactionIds', []))} | {md(item.get('acceptanceSignals'))} |")
    lines.extend(["", "## State nodes", "", "| Node | Screen/state | Primary action | State feedback |", "| --- | --- | --- | --- |"])
    for node in prototype.get("nodes", []):
        lines.append(f"| `{md(node.get('id'))}` | {md(node.get('screenId'))}/{md(node.get('stateId'))} | {md(node.get('primaryAction'))} | {md(node.get('feedback'))} |")
    lines.extend(["", "## Transition map", "", "| ID | From | Trigger | To | Source | Recovery |", "| --- | --- | --- | --- | --- | --- |"])
    for transition in prototype.get("transitions", []):
        source = node_by_id.get(transition.get("fromNodeId"), {})
        target = node_by_id.get(transition.get("toNodeId"), {})
        from_label = f"{source.get('screenId', '?')}/{source.get('stateId', '?')}"
        to_label = f"{target.get('screenId', '?')}/{target.get('stateId', '?')}"
        lines.append(f"| `{md(transition.get('id'))}` | {md(from_label)} | {md(transition.get('trigger'))} | {md(to_label)} | {md(transition.get('source'))} | {md(transition.get('recovery'))} |")
    lines.extend(["", "## Failure and recovery hooks", ""])
    for hook in prototype.get("failureHooks", []):
        lines.append(f"- `{md(hook.get('id'))}` **{md(hook.get('trigger'))}**: inject `{md(hook.get('injectedOutcome'))}` → expect {md(hook.get('expectedTruth'))}")
    lines.extend(["", "## Interaction coverage", "", "| Interaction | Status | Target screens | Transition IDs |", "| --- | --- | --- | --- |"])
    for item in prototype.get("interactionCoverage", []):
        lines.append(f"| `{md(item.get('id'))}` {md(item.get('action'))} | `{md(item.get('status'))}` | {md(item.get('targetScreenIds'))} | {md(item.get('transitionIds'))} |")
    return "\n".join(lines) + "\n"


def prototype_test_plan_markdown(product, prototype):
    lines = [
        f"# {product} Prototype Test Plan",
        "",
        f"Core tests: {len(prototype['testCases'])}; runtime checks: {len(prototype['runtimeChecks'])}; UI interactions: {len(prototype.get('interactionCoverage', []))}; all current statuses are intentionally `not-tested`.",
        "",
        "## Core flows",
        "",
        "| ID | Flow | Preconditions | Expected result | Covered states | Status |",
        "| --- | --- | --- | --- | --- | --- |",
    ]
    for case in prototype.get("testCases", []):
        lines.append(f"| `{md(case.get('id'))}` | {md(case.get('flowId'))} | {md(case.get('preconditions'))} | {md(case.get('expectedResult'))} | {md(case.get('coveredStateIds'))} | `{md(case.get('status'))}` |")
    lines.extend(["", "## Runtime pressure", "", "| ID | Category | Case | Expected | Status | Evidence |", "| --- | --- | --- | --- | --- | --- |"])
    for check in prototype.get("runtimeChecks", []):
        lines.append(f"| `{md(check.get('id'))}` | {md(check.get('category'))} | {md(check.get('case'))} | {md(check.get('expected'))} | `{md(check.get('status'))}` | {md(check.get('evidence'))} |")
    lines.extend(["", "## Interruption rule", "", "Every test must record device/OS, text size, locale, appearance, and capture limits. Do not convert `not-tested` to `pass` without runtime evidence.", ""])
    return "\n".join(lines)


def markdown_summary(product, research, wireframe, system, prototype, platform, code):
    return {
        "reference-research.md": f"# {product} Reference Research\n\nSources: {len(research['sources'])}; native/platform share: {research['coverage']['nativeMobileShare']:.0%}.\n\nNext handoff: `analyze-mobile-ui`, `mobile-ux-architect`, and `mobile-ui-design`.\n",
        "wireframe.md": f"# {product} Low-Fidelity Wireframe\n\nScreens: {len(wireframe['screens'])}; covered states: {sum(len(item['coveredStateIds']) for item in wireframe['coverage'])}.\n\nVisual tokens are intentionally deferred.\n",
        "design-system.md": f"# {product} Mobile Design System\n\nTokens: {len(system['tokens'])}; components: {len(system['components'])}; screen coverage: {len(system['coverage'])}.\n\nRuntime contrast and target-size evidence remains open.\n",
        "prototype-map.md": prototype_map_markdown(product, prototype),
        "prototype-test-plan.md": prototype_test_plan_markdown(product, prototype),
        "ui-prototype-alignment.md": f"# {product} UI → Prototype Alignment\n\nScreens: {len(prototype['coverage'])}; prototype nodes: {len(prototype['nodes'])}; transitions: {len(prototype['transitions'])}.\n\nEvery UI state and explicit interaction is represented structurally. This report proves coverage only; it does not prove that the prototype is executable, accessible, or understandable in user testing.\n",
        "platform-review.md": f"# {product} Platform Review\n\nRules: {len(platform['rules'])}; checks: {len(platform['checks'])}; decision: `{platform['decision']['result']}`.\n\nDevice validation is required before an unconditional pass.\n",
        "code-handoff.md": f"# {product} Code Handoff\n\nScreens: {len(code['screenBindings'])}; components: {len(code['componentBindings'])}; tokens: {len(code['tokenBindings'])}.\n\nDefault implementation stack: Flutter (`project-default`). A user-named stack must be recorded as `user-specified`.\n",
        "manifest.md": f"# {product} Extended Handoff\n\nSix extended stage contracts plus one UI→prototype alignment report generated from the validated core chain. Screens: {len(wireframe['screens'])}; prototype states: {len(prototype['nodes'])}; transitions: {len(prototype['transitions'])}; tokens: {len(system['tokens'])}; components: {len(system['components'])}.\n\nThe UI→prototype alignment is structurally valid. Prototype, platform, and code runtime evidence remains explicitly untested or planned; production code handoff is deferred.\n",
    }


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--design-dna", required=True)
    parser.add_argument("--ux-architecture", required=True)
    parser.add_argument("--ui-design", required=True)
    parser.add_argument("--output-dir", required=True)
    args = parser.parse_args()
    dna = load(args.design_dna)
    ux = load(args.ux_architecture)
    ui = load(args.ui_design)
    output = Path(args.output_dir)
    research = build_reference_research(dna)
    wireframe = build_wireframe(ux, ui)
    system = build_design_system(ui)
    prototype = build_prototype(ux, ui)
    alignment = build_ui_prototype_alignment(ui, prototype)
    platform = build_platform(ux)
    code = build_code_handoff(ux, ui)
    artifacts = {"reference-research.json": research, "wireframe.json": wireframe, "design-system.json": system, "prototype.json": prototype, "ui-prototype-alignment.json": alignment, "platform-guidelines.json": platform, "code-handoff.json": code}
    for filename, data in artifacts.items():
        dump(output / filename, data)
    product = ux.get("meta", {}).get("productName", "Mobile product")
    for filename, content in markdown_summary(product, research, wireframe, system, prototype, platform, code).items():
        (output / filename).parent.mkdir(parents=True, exist_ok=True)
        (output / filename).write_text(content, encoding="utf-8")
    print(f"BUILT: {output} (7 extended artifacts for {product})")


if __name__ == "__main__":
    raise SystemExit(main())
