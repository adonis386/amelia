import copy
import json
import subprocess
import sys
import tempfile
import unittest
from pathlib import Path


ROOT = Path(__file__).resolve().parents[1]
PYTHON = sys.executable

VALIDATORS = {
    "research": ROOT / "skills/mobile-reference-research/scripts/validate_reference_research.py",
    "wireframe": ROOT / "skills/mobile-wireframe/scripts/validate_wireframe.py",
    "system": ROOT / "skills/mobile-design-system/scripts/validate_design_system.py",
    "prototype": ROOT / "skills/mobile-prototype/scripts/validate_prototype.py",
    "platform": ROOT / "skills/mobile-platform-guidelines/scripts/validate_platform_guidelines.py",
    "code": ROOT / "skills/mobile-design-to-code/scripts/validate_code_handoff.py",
}
ALIGNMENT_VALIDATOR = ROOT / "skills/mobile-prototype/scripts/validate_ui_prototype_alignment.py"
RUNNER_RENDERER = ROOT / "skills/mobile-prototype/scripts/render_prototype_html.py"
RUNNER_VALIDATOR = ROOT / "skills/mobile-prototype/scripts/validate_prototype_runner.py"
FLUTTER_SCAFFOLDER = ROOT / "skills/mobile-design-to-code/scripts/scaffold_flutter_app.py"


def run(validator, data):
    temp = tempfile.NamedTemporaryFile(mode="w", suffix=".json", encoding="utf-8", delete=False)
    try:
        json.dump(data, temp)
        temp.close()
        return subprocess.run([PYTHON, str(validator), temp.name], cwd=ROOT, text=True, capture_output=True)
    finally:
        Path(temp.name).unlink(missing_ok=True)


def contracts():
    return {
        "research": {
            "schemaVersion": "0.1.0",
            "meta": {"productName": "Test App", "platform": "cross-platform", "researchMode": "compare", "question": "How should the core task feel native?", "accessedAt": "2026-08-07"},
            "sources": [
                {"id": "RF1", "name": "Native iOS app", "kind": "native-mobile", "source": "local://ios", "platform": "ios", "evidenceStatus": "observed", "accessedAt": "2026-08-07", "limitations": "Static screenshots."},
                {"id": "RF2", "name": "Native Android app", "kind": "native-mobile", "source": "local://android", "platform": "android", "evidenceStatus": "observed", "accessedAt": "2026-08-07", "limitations": "No runtime access."},
                {"id": "RF3", "name": "Platform surface", "kind": "platform-surface", "source": "https://developer.apple.com/design/", "platform": "ios", "evidenceStatus": "observed", "accessedAt": "2026-08-07", "limitations": "Guidance requires version check."},
            ],
            "comparisons": [{"id": "C1", "sourceIds": ["RF1", "RF2"], "productMechanic": "One short task creates durable value.", "taskPattern": "Entry action feedback result.", "nativeBehavior": "Native input and back behavior.", "visualGrammar": "Content-led utility.", "borrow": "Keep the action focused.", "avoid": "Do not copy trade dress.", "targetDecision": "Editor structure.", "confidence": "medium"}],
            "decisions": [{"id": "D1", "sourceIds": ["RF1"], "decision": "Use visible save feedback.", "type": "transfer", "targetApplication": "Editor", "rationale": "Preserves trust.", "confidence": "medium"}],
            "coverage": {"nativeMobileShare": 1.0, "hasNativeMobile": True, "hasPlatformSurface": True, "gaps": []},
            "shortlist": {"uxSourceIds": ["RF1", "RF2"], "platformSourceIds": ["RF3"], "visualSourceIds": ["RF1"], "rejectedPatterns": ["branded character"]},
            "openQuestions": [], "confidence": "medium",
        },
        "wireframe": {
            "schemaVersion": "0.1.0",
            "meta": {"productName": "Test App", "platform": "ios", "sourceUxPath": "ux.json", "wireframeMode": "low-fidelity", "confidence": "medium"},
            "assumptions": [], "navigation": {"destinations": ["S1"], "globalOverlays": [], "systemHandoffs": []},
            "screens": [{"sourceScreenId": "S1", "name": "Home", "userQuestion": "What can I do now?", "primaryAction": "Start", "stateIds": ["ST1"], "entryPoints": ["Launch"], "exitPoints": ["Editor"], "regions": [{"id": "R1", "order": 1, "name": "Content", "semanticRole": "context", "layoutBehavior": "scroll", "contentPressure": "short", "stateBehavior": "preserve identity"}]}],
            "overlays": [], "flowFrames": [{"id": "FF1", "flowId": "F1", "before": "Home", "during": "Editor", "after": "Saved page", "failureRecovery": "Retry without losing text"}],
            "coverage": [{"sourceScreenId": "S1", "requiredStateIds": ["ST1"], "coveredStateIds": ["ST1"], "acceptanceSignals": ["Start is reachable"]}], "openQuestions": [],
        },
        "system": {
            "schemaVersion": "0.1.0",
            "meta": {"productName": "Test App", "platform": "cross-platform", "sourcePaths": ["design-dna.json"], "systemMode": "product", "confidence": "medium"},
            "thesis": "Semantic tokens keep the core task quiet and trustworthy.",
            "foundations": {key: value for key, value in [("color", "Semantic surfaces"), ("typography", "Readable roles"), ("spacing", "Eight point rhythm"), ("shape", "Moderate rounding"), ("elevation", "Reserved depth"), ("iconography", "Labeled system icons"), ("motion", "Short reversible transitions"), ("content", "Direct copy"), ("accessibility", "Non-color state meaning")]},
            "tokens": [{"id": "T1", "layer": "semantic", "role": "surface-primary", "value": "#FFFFFF", "valueType": "color", "origin": "specified", "sourcePath": "design-dna.json", "confidence": "medium", "usage": "Primary app surface."}],
            "components": [{"id": "C1", "name": "Primary action", "purpose": "Start the core task.", "anatomy": "Label and hit area.", "variants": "Default and disabled.", "states": "Default, pressed, disabled.", "tokenIds": ["T1"], "contentRules": "Verb first.", "accessibility": "Named action with visible focus.", "platformVariants": "Native button semantics."}],
            "themes": [{"id": "TH1", "name": "Light", "mode": "light", "tokenOverrides": {}}], "platformVariants": [],
            "governance": {"naming": "Semantic kebab-case.", "deprecation": "Mark before removal.", "owner": "Design system owner.", "reviewCadence": "Per release."},
            "coverage": [{"screenId": "S1", "tokenIds": ["T1"], "componentIds": ["C1"], "acceptanceSignals": ["Action remains legible"]}], "openQuestions": [],
        },
        "prototype": {
            "schemaVersion": "0.1.0",
            "meta": {"productName": "Test App", "platform": "ios", "prototypeTarget": "behavior-prototype", "evidenceStatus": "planned", "sourcePaths": ["wireframe.json"], "confidence": "medium"},
            "scope": {"criticalFlowIds": ["F1"], "highRiskStateIds": ["ST2"], "implementationBoundary": "Core task only."},
            "nodes": [{"id": "P1", "screenId": "S1", "stateId": "ST1", "kind": "screen", "entry": "Launch", "primaryAction": "Start", "feedback": "Editor opens", "exit": "P2"}, {"id": "P2", "screenId": "S2", "stateId": "ST2", "kind": "screen", "entry": "Start", "primaryAction": "Save", "feedback": "Saved or retained failure", "exit": "P1"}],
            "transitions": [{"id": "TR1", "fromNodeId": "P1", "trigger": "Tap Start", "systemResponse": "Open editor", "motion": "Native push, reduced-motion instant", "feedback": "Focus input", "toNodeId": "P2", "recovery": "Back preserves draft"}],
            "failureHooks": [{"id": "FH1", "area": "persistence", "trigger": "Save", "injectedOutcome": "Write fails", "expectedTruth": "Text remains editable"}],
            "runtimeChecks": [{"id": "RC1", "category": "accessibility", "case": "Large text", "deviceOrSetting": "iOS Large Text", "expected": "Controls reflow", "status": "not-tested", "evidence": ""}],
            "testCases": [{"id": "TC1", "flowId": "F1", "preconditions": ["App launched"], "actions": ["Tap Start"], "expectedResult": "Editor opens", "status": "not-tested", "evidence": ""}],
            "deliverables": [], "openQuestions": [],
        },
        "platform": {
            "schemaVersion": "0.1.0",
            "meta": {"productName": "Test App", "platformMode": "cross-platform", "osScope": ["iOS", "Android"], "checkedAt": "2026-08-07", "confidence": "medium"},
            "sources": [{"id": "SRC1", "title": "Platform guidance", "urlOrPath": "local://platform", "platform": "cross-platform", "versionScope": "2026-08", "checkedAt": "2026-08-07", "limitations": "Runtime behavior not tested."}],
            "outcomeParity": [{"id": "OP1", "outcome": "Return to draft", "iosExpression": "Swipe/back", "androidExpression": "Predictive Back", "differenceReason": "Native system behavior.", "acceptanceSignal": "Draft survives."}],
            "rules": [{"id": "PG1", "platform": "ios", "area": "navigation", "statement": "Back preserves draft.", "priority": "must", "sourceIds": ["SRC1"], "verification": "Device test."}],
            "checks": [{"id": "CHK1", "ruleIds": ["PG1"], "target": "Editor", "status": "not-tested", "evidence": "", "owner": "iOS engineer", "fix": "Preserve draft.", "verification": "Run interruption test."}],
            "fallbacks": [{"id": "FB1", "systemSurface": "Notifications", "deniedOrUnavailableState": "Denied", "inAppFallback": "Manual reminder setting", "coreValuePreserved": "true"}],
            "deviceTestPlan": ["Back and lifecycle"], "decision": {"result": "conditional", "conditions": ["Run device test."]}, "openQuestions": [],
        },
        "code": {
            "schemaVersion": "0.1.0",
            "meta": {"productName": "Test App", "platform": "ios", "framework": "Flutter", "frameworkVersion": "project-pinned", "frameworkSelectionSource": "project-default", "sourcePaths": ["design-package.json"], "handoffMode": "plan", "confidence": "medium"},
            "scope": {"includedScreenIds": ["S1"], "includedStateIds": ["ST1"], "buildEntry": "App.swift", "assumptions": []},
            "tokenBindings": [{"designTokenId": "T1", "codeToken": "Theme.surfacePrimary", "filePath": "Theme.swift", "status": "planned", "notes": "Semantic token."}],
            "componentBindings": [{"designComponentId": "C1", "codeComponent": "PrimaryAction", "filePath": "Components/PrimaryAction.swift", "propsAndStates": "label, disabled", "accessibility": "Button label and focus", "platformVariants": "Native button", "status": "planned"}],
            "screenBindings": [{"sourceScreenId": "S1", "routeOrView": "HomeView", "stateMappings": "ST1", "actions": "Start", "dataBoundary": "ViewModel", "recovery": "Preserve state", "acceptanceSignals": "Primary action reachable"}],
            "platformMappings": [{"id": "PM1", "capability": "Keyboard", "platform": "ios", "implementation": "Native text input", "fallback": "Visible focus", "verification": "Device test"}],
            "testMatrix": [{"id": "CT1", "category": "core-flow", "case": "Start editor", "expected": "Editor opens", "status": "planned", "evidence": ""}],
            "deliverables": [], "openQuestions": [],
        },
    }


class ExtendedContractTests(unittest.TestCase):
    def test_flutter_scaffolder_emits_compilable_entry_and_owned_navigator(self):
        with tempfile.TemporaryDirectory() as temp_dir:
            output = Path(temp_dir) / "app"
            result = subprocess.run([
                PYTHON, str(FLUTTER_SCAFFOLDER),
                "--handoff", str(ROOT / "benchmark-results/extended-margin-run-1/code-handoff.json"),
                "--output", str(output),
                "--source-only",
            ], cwd=ROOT, text=True, capture_output=True)
            self.assertEqual(result.returncode, 0, result.stdout + result.stderr)
            main_source = (output / "lib/main.dart").read_text(encoding="utf-8")
            app_source = (output / "lib/app.dart").read_text(encoding="utf-8")
            self.assertIn("import 'package:flutter/material.dart';", main_source)
            self.assertIn("runApp(const MarginApp());", main_source)
            self.assertIn("GlobalKey<NavigatorState> _navigatorKey", app_source)
            self.assertIn("navigatorKey: _navigatorKey", app_source)
            self.assertIn("await navigator.push<EditorResult>", app_source)

    def test_extended_builder_produces_valid_margin_handoff(self):
        builder = ROOT / "shared/scripts/build_extended_contracts.py"
        with tempfile.TemporaryDirectory() as temp_dir:
            result = subprocess.run([
                PYTHON, str(builder),
                "--design-dna", str(ROOT / "benchmark-results/finch-run-1/design-dna.json"),
                "--ux-architecture", str(ROOT / "benchmark-results/ux-architect-margin-run-1/ux-architecture.json"),
                "--ui-design", str(ROOT / "benchmark-results/ui-design-margin-run-1/ui-design.json"),
                "--output-dir", temp_dir,
            ], cwd=ROOT, text=True, capture_output=True)
            self.assertEqual(result.returncode, 0, result.stdout + result.stderr)
            expected = {
                "reference-research.json": "research",
                "wireframe.json": "wireframe",
                "design-system.json": "system",
                "prototype.json": "prototype",
                "platform-guidelines.json": "platform",
                "code-handoff.json": "code",
            }
            for filename, validator_name in expected.items():
                artifact = Path(temp_dir) / filename
                self.assertTrue(artifact.is_file(), artifact)
                command = [PYTHON, str(VALIDATORS[validator_name]), str(artifact)]
                if validator_name == "system":
                    command.extend(["--source-ui", str(ROOT / "benchmark-results/ui-design-margin-run-1/ui-design.json")])
                validation = subprocess.run(command, cwd=ROOT, text=True, capture_output=True)
                self.assertEqual(validation.returncode, 0, validation.stdout + validation.stderr)
            design_system = json.loads((Path(temp_dir) / "design-system.json").read_text(encoding="utf-8"))
            self.assertEqual(design_system["visualLock"]["status"], "locked")
            self.assertEqual(design_system["visualLock"]["themeVariant"], "reference-rich-modular")
            self.assertTrue(design_system["visualLock"]["themeTokens"])
            alignment = subprocess.run([
                PYTHON, str(ALIGNMENT_VALIDATOR),
                "--ui-design", str(ROOT / "benchmark-results/ui-design-margin-run-1/ui-design.json"),
                "--prototype", str(Path(temp_dir) / "prototype.json"),
                "--alignment-report", str(Path(temp_dir) / "ui-prototype-alignment.json"),
            ], cwd=ROOT, text=True, capture_output=True)
            self.assertEqual(alignment.returncode, 0, alignment.stdout + alignment.stderr)

    def test_ui_prototype_alignment_rejects_missing_state(self):
        builder = ROOT / "shared/scripts/build_extended_contracts.py"
        with tempfile.TemporaryDirectory() as temp_dir:
            result = subprocess.run([
                PYTHON, str(builder),
                "--design-dna", str(ROOT / "benchmark-results/finch-run-1/design-dna.json"),
                "--ux-architecture", str(ROOT / "benchmark-results/ux-architect-margin-run-1/ux-architecture.json"),
                "--ui-design", str(ROOT / "benchmark-results/ui-design-margin-run-1/ui-design.json"),
                "--output-dir", temp_dir,
            ], cwd=ROOT, text=True, capture_output=True)
            self.assertEqual(result.returncode, 0, result.stdout + result.stderr)
            prototype_path = Path(temp_dir) / "prototype.json"
            prototype = json.loads(prototype_path.read_text(encoding="utf-8"))
            prototype["nodes"].pop()
            broken_path = Path(temp_dir) / "broken-prototype.json"
            broken_path.write_text(json.dumps(prototype), encoding="utf-8")
            alignment = subprocess.run([
                PYTHON, str(ALIGNMENT_VALIDATOR),
                "--ui-design", str(ROOT / "benchmark-results/ui-design-margin-run-1/ui-design.json"),
                "--prototype", str(broken_path),
            ], cwd=ROOT, text=True, capture_output=True)
            self.assertNotEqual(alignment.returncode, 0, alignment.stdout + alignment.stderr)
            self.assertIn("missing prototype states", alignment.stdout)

    def test_prototype_runner_round_trip_embeds_contract_and_review_controls(self):
        prototype = ROOT / "benchmark-results/extended-margin-run-1/prototype.json"
        ui_design = ROOT / "benchmark-results/ui-design-margin-run-1/ui-design.json"
        with tempfile.TemporaryDirectory() as temp_dir:
            output = Path(temp_dir) / "prototype-runner" / "index.html"
            rendered = subprocess.run([
                PYTHON, str(RUNNER_RENDERER),
                "--ui-design", str(ui_design),
                "--design-system", str(ROOT / "benchmark-results/extended-margin-run-1/design-system.json"),
                "--prototype", str(prototype),
                "--output", str(output),
            ], cwd=ROOT, text=True, capture_output=True)
            self.assertEqual(rendered.returncode, 0, rendered.stdout + rendered.stderr)
            checked = subprocess.run([
                PYTHON, str(RUNNER_VALIDATOR),
                "--html", str(output),
                "--prototype", str(prototype),
                "--design-system", str(ROOT / "benchmark-results/extended-margin-run-1/design-system.json"),
            ], cwd=ROOT, text=True, capture_output=True)
            self.assertEqual(checked.returncode, 0, checked.stdout + checked.stderr)
            report = json.loads((output.parent / "runner-report.json").read_text(encoding="utf-8"))
            self.assertEqual(report["status"], "generated")
            self.assertEqual(report["runtimeEvidence"], "not-tested")
            self.assertEqual(report["counts"]["nodes"], 35)
            markup = output.read_text(encoding="utf-8")
            self.assertIn('id="save-failure"', markup)
            self.assertIn("body.preview-mode", markup)
            self.assertIn("inspect=1", markup)
            self.assertIn("#B8A5FF", markup)
            self.assertIn("reference-rich-modular", markup)
            self.assertTrue(report["visualLockConsumed"])
            self.assertEqual(report["selectedStyleFamily"], "Colorful Content Utility")

    def test_visual_lock_theme_tokens_cannot_drift_in_design_system(self):
        source_ui = ROOT / "benchmark-results/ui-design-margin-run-1/ui-design.json"
        source_system = ROOT / "benchmark-results/extended-margin-run-1/design-system.json"
        with tempfile.TemporaryDirectory() as temp_dir:
            broken = json.loads(source_system.read_text(encoding="utf-8"))
            broken["visualLock"]["themeTokens"]["action-primary"] = "#B94F35"
            broken_path = Path(temp_dir) / "broken-design-system.json"
            broken_path.write_text(json.dumps(broken), encoding="utf-8")
            validation = subprocess.run([
                PYTHON, str(VALIDATORS["system"]), str(broken_path), "--source-ui", str(source_ui),
            ], cwd=ROOT, text=True, capture_output=True)
            self.assertNotEqual(validation.returncode, 0, validation.stdout + validation.stderr)
            self.assertIn("themeTokens", validation.stdout)

    def test_prototype_renderer_blocks_unlocked_visual_direction(self):
        prototype = ROOT / "benchmark-results/extended-margin-run-1/prototype.json"
        ui_design = ROOT / "benchmark-results/ui-design-margin-run-1/ui-design.json"
        source_system = ROOT / "benchmark-results/extended-margin-run-1/design-system.json"
        with tempfile.TemporaryDirectory() as temp_dir:
            broken = json.loads(source_system.read_text(encoding="utf-8"))
            broken["visualLock"]["status"] = "unlocked"
            broken_path = Path(temp_dir) / "unlocked-design-system.json"
            broken_path.write_text(json.dumps(broken), encoding="utf-8")
            output = Path(temp_dir) / "prototype-runner" / "index.html"
            rendered = subprocess.run([
                PYTHON, str(RUNNER_RENDERER),
                "--ui-design", str(ui_design),
                "--design-system", str(broken_path),
                "--prototype", str(prototype),
                "--output", str(output),
            ], cwd=ROOT, text=True, capture_output=True)
            self.assertNotEqual(rendered.returncode, 0, rendered.stdout + rendered.stderr)
            self.assertIn("visualLock", rendered.stdout + rendered.stderr)

    def test_all_extended_contracts_pass(self):
        for name, data in contracts().items():
            result = run(VALIDATORS[name], data)
            self.assertEqual(result.returncode, 0, f"{name}: {result.stdout}{result.stderr}")

    def test_reference_research_rejects_weak_native_coverage(self):
        data = copy.deepcopy(contracts()["research"])
        data["sources"][0]["kind"] = "graphic-tradition"
        data["sources"][1]["kind"] = "physical-world"
        result = run(VALIDATORS["research"], data)
        self.assertNotEqual(result.returncode, 0, result.stdout + result.stderr)
        self.assertIn("FAIL", result.stdout)

    def test_wireframe_rejects_false_state_coverage(self):
        data = copy.deepcopy(contracts()["wireframe"])
        data["coverage"][0]["coveredStateIds"] = []
        result = run(VALIDATORS["wireframe"], data)
        self.assertNotEqual(result.returncode, 0, result.stdout + result.stderr)

    def test_design_system_rejects_unknown_token_reference(self):
        data = copy.deepcopy(contracts()["system"])
        data["components"][0]["tokenIds"] = ["T999"]
        result = run(VALIDATORS["system"], data)
        self.assertNotEqual(result.returncode, 0, result.stdout + result.stderr)

    def test_prototype_rejects_untested_package_claimed_tested(self):
        data = copy.deepcopy(contracts()["prototype"])
        data["meta"]["evidenceStatus"] = "tested"
        result = run(VALIDATORS["prototype"], data)
        self.assertNotEqual(result.returncode, 0, result.stdout + result.stderr)

    def test_platform_review_rejects_pass_without_evidence(self):
        data = copy.deepcopy(contracts()["platform"])
        data["checks"][0]["status"] = "pass"
        result = run(VALIDATORS["platform"], data)
        self.assertNotEqual(result.returncode, 0, result.stdout + result.stderr)

    def test_code_handoff_rejects_pass_without_evidence(self):
        data = copy.deepcopy(contracts()["code"])
        data["testMatrix"][0]["status"] = "pass"
        result = run(VALIDATORS["code"], data)
        self.assertNotEqual(result.returncode, 0, result.stdout + result.stderr)


if __name__ == "__main__":
    unittest.main()
