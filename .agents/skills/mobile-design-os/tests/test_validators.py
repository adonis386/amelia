import copy
import hashlib
import json
import re
import subprocess
import sys
import tempfile
import unittest
import zipfile
from pathlib import Path


ROOT = Path(__file__).resolve().parents[1]
PYTHON = sys.executable

VALIDATORS = {
    "design_dna": ROOT / "skills/analyze-mobile-ui/scripts/validate_design_dna.py",
    "product_brief": ROOT / "skills/mobile-product-brief/scripts/validate_product_brief.py",
    "ux": ROOT / "skills/mobile-ux-architect/scripts/validate_ux_architecture.py",
    "ui": ROOT / "skills/mobile-ui-design/scripts/validate_ui_design.py",
    "review": ROOT / "skills/mobile-design-review/scripts/validate_review.py",
    "package": ROOT / "shared/scripts/validate_design_package.py",
    "evaluation_cases": ROOT / "evaluations/scripts/validate_evaluation_cases.py",
}

ARTIFACTS = {
    "finch_dna": ROOT / "benchmark-results/finch-run-1/design-dna.json",
    "locket_dna": ROOT / "benchmark-results/locket-run-1/design-dna.json",
    "product_brief": ROOT / "benchmark-results/product-brief-homesignal-run-1/product-brief.json",
    "ux": ROOT / "benchmark-results/ux-architect-homesignal-run-1/ux-architecture.json",
    "ui": ROOT / "benchmark-results/ui-design-homesignal-run-1/ui-design.json",
    "review": ROOT / "benchmark-results/design-review-homesignal-run-1/review.json",
    "package": ROOT / "benchmark-results/homesignal-design-package/design-package.json",
    "margin_product_brief": ROOT / "benchmark-results/product-brief-margin-run-1/product-brief.json",
    "margin_ux": ROOT / "benchmark-results/ux-architect-margin-run-1/ux-architecture.json",
    "margin_ui": ROOT / "benchmark-results/ui-design-margin-run-1/ui-design.json",
    "margin_review": ROOT / "benchmark-results/design-review-margin-run-1/review.json",
    "margin_package": ROOT / "benchmark-results/margin-design-package/design-package.json",
    "evaluation_cases": ROOT / "evaluations/cases/lightweight-cases.json",
}


def run(*args):
    return subprocess.run([str(arg) for arg in args], cwd=ROOT, text=True, capture_output=True)


def load(path):
    return json.loads(path.read_text(encoding="utf-8"))


def valid_mobile_visual_exploration():
    references = [
        {
            "id": "RF1", "source": "https://example.com/native-writing", "name": "Focused native writing app", "kind": "native-mobile",
            "evidenceStatus": "observed", "borrow": "Focused editor hierarchy and keyboard behavior.",
            "avoid": "Do not copy branded controls or trade dress."
        },
        {
            "id": "RF2", "source": "https://example.com/native-archive", "name": "Native archive app", "kind": "native-mobile",
            "evidenceStatus": "observed", "borrow": "Dense but readable saved-item browsing.",
            "avoid": "Do not copy its navigation labels or row styling."
        },
        {
            "id": "RF3", "source": "https://developer.apple.com/design/human-interface-guidelines/", "name": "iOS text and navigation surfaces", "kind": "platform-surface",
            "evidenceStatus": "observed", "borrow": "System navigation, text input, menus, and focus order.",
            "avoid": "Do not treat platform chrome as the product identity."
        },
        {
            "id": "RF4", "source": "local://page-edge-index", "name": "Page-edge index", "kind": "physical-world",
            "evidenceStatus": "proposed", "borrow": "A tactile edge cue for moving between saved pages.",
            "avoid": "Do not reproduce a book cover or print-page layout."
        },
        {
            "id": "RF5", "source": "local://paper-settling-motion", "name": "Paper settling motion", "kind": "motion-sensory",
            "evidenceStatus": "proposed", "borrow": "A short save transition with clear continuity.",
            "avoid": "Do not delay saving or require motion to understand success."
        },
    ]
    archetypes = ["calm utility", "tactile object", "content native"]
    scores = [
        {"taskClarity": 5, "nativeBehavior": 5, "interactionDelight": 4, "repeatedUseComfort": 5, "visualIdentity": 3, "feasibility": 5},
        {"taskClarity": 5, "nativeBehavior": 5, "interactionDelight": 5, "repeatedUseComfort": 5, "visualIdentity": 4, "feasibility": 4},
        {"taskClarity": 4, "nativeBehavior": 5, "interactionDelight": 4, "repeatedUseComfort": 5, "visualIdentity": 4, "feasibility": 4},
    ]
    style_systems = [
        {
            "palette": "Warm white, apricot, lavender, and one ink action.",
            "typography": "Friendly rounded sans with compact interface labels.",
            "materials": "Soft polymer surfaces with a tactile paperless finish.",
            "composition": "Color-blocked home modules with a low thumb action zone.",
            "signatureAsset": "A small memory tile that becomes the saved-page marker.",
            "themeVariant": "reference-rich-modular",
            "themeTokens": {
                "surface-canvas": "#F2F3F0", "surface-raised": "#FFFFFF", "text-primary": "#17181C", "text-secondary": "#5E6067",
                "action-primary": "#17181C", "action-on-primary": "#FFFFFF", "border-subtle": "#D8D9D5", "status-success": "#2D8060",
                "status-warning": "#A76524", "text-writing": "system sans", "text-interface": "system sans", "space-grid": "4px", "radius-contained": "22px",
                "surface-accent-lavender": "#B8A5FF", "surface-accent-mint": "#B9E7D1", "surface-accent-yellow": "#F5D65A", "surface-accent-coral": "#FF9B7B"
            }
        },
        {
            "palette": "Graphite, warm white, and acid lime.",
            "typography": "Wide grotesk title with compact utility labels.",
            "materials": "Anodized metal and tactile polymer.",
            "composition": "Object-led stage with a bottom thumb dock.",
            "signatureAsset": "A tactile object that resolves into the saved state.",
            "themeVariant": "object-rich-dark",
            "themeTokens": {
                "surface-canvas": "#15191A", "surface-raised": "#242A29", "text-primary": "#F7F7F0", "text-secondary": "#B8C0B9",
                "action-primary": "#C9FF32", "action-on-primary": "#111411", "border-subtle": "#3C4640", "status-success": "#C9FF32",
                "status-warning": "#FFB04C", "text-writing": "wide grotesk sans", "text-interface": "system sans", "space-grid": "4px", "radius-contained": "20px",
                "surface-accent-lavender": "#6D6BFF", "surface-accent-mint": "#B6E86B", "surface-accent-yellow": "#C9FF32", "surface-accent-coral": "#FF8068"
            }
        },
        {
            "palette": "Pale blue-gray, charcoal, and one cobalt signal.",
            "typography": "Humanist sans with compact editorial metadata.",
            "materials": "Soft spatial glass with solid utility surfaces.",
            "composition": "Layered spatial cards with one continuous content rail.",
            "signatureAsset": "A continuous content ribbon marking page identity.",
            "themeVariant": "spatial-cobalt",
            "themeTokens": {
                "surface-canvas": "#E8EEF5", "surface-raised": "#FFFFFF", "text-primary": "#172030", "text-secondary": "#56657A",
                "action-primary": "#274CDE", "action-on-primary": "#FFFFFF", "border-subtle": "#C8D4E2", "status-success": "#2C8A72",
                "status-warning": "#B8772B", "text-writing": "humanist sans", "text-interface": "system sans", "space-grid": "4px", "radius-contained": "20px",
                "surface-accent-lavender": "#C5C4FF", "surface-accent-mint": "#B9E8DF", "surface-accent-yellow": "#F3D968", "surface-accent-coral": "#FF9B7B"
            }
        },
    ]
    candidates = []
    for index, archetype in enumerate(archetypes, start=1):
        candidates.append({
            "id": f"VD{index}",
            "name": f"Experience {index}",
            "styleFamily": ["Colorful Content Utility", "Tactile Object Utility", "Spatial Cobalt Archive"][index - 1],
            "familyEvidence": [
                "Light board, purposeful color modules, varied card rhythm, and real bottom navigation from the supplied mobile board.",
                "Product-led object stage, dark utility surfaces, and an active lime signal from the supplied hardware references.",
                "Layered spatial surfaces, pale blue-gray field, and one strong cobalt action from the supplied discovery references.",
            ][index - 1],
            "referenceIds": [["RF1", "RF2", "RF3"], ["RF1", "RF2"], ["RF2", "RF3"]][index - 1],
            "interactionArchetype": archetype,
            "thesis": "Make one private writing interval feel direct, tactile, and durable.",
            "styleSystem": style_systems[index - 1],
            "nativeStructure": {
                "navigationModel": "One native tab level with a focused editor push.",
                "primaryAction": "Start writing remains visible in the lower-middle thumb zone.",
                "contentHierarchy": "Prompt, primary action, retained draft, then quiet history.",
                "thumbReach": "Frequent actions stay reachable; gestures have visible alternatives.",
                "systemSurfaces": "Use native keyboard, menus, permission handoff, and confirmation.",
                "repeatedUse": "Ceremonial copy collapses after first use while the task remains stable."
            },
            "stateSequence": {
                "before": "Today shows the prompt, retained draft, and one writing action.",
                "during": "Editor keeps native input visible and gives interruptible save feedback.",
                "after": "The same page settles into Volume with identity and durability status."
            },
            "visualRole": "Page-edge and cursor details support state without determining layout.",
            "posterizationRisk": "low",
            "risk": "Needs Dynamic Type, keyboard, and repeated-use prototype testing.",
            "scores": scores[index - 1],
        })
    return {
        "mode": "replace",
        "intensity": "bold",
        "productMechanism": "Turn a short private writing interval into one durable page.",
        "usageScene": "A person writes one-handed during a quiet pause and may be interrupted.",
        "categoryRut": "Editorial poster placed inside a phone with oversized display type.",
        "sharedFrame": {
            "screenFlow": ["Today / home", "Editor / write", "Volume / saved result"],
            "copyAndState": "Same copy, state sequence, and primary action in all three previews.",
            "deviceFrame": "Same portrait iPhone frame and safe areas.",
            "canvas": "Same light presentation board and equal gutters.",
            "density": "Same moderate product density with two to four purposeful modules.",
            "primaryAction": "Start writing remains the dominant action."
        },
        "referenceFingerprint": {
            "presentationGrammar": "Light multi-screen board with consistent portrait devices and restrained shadows.",
            "density": "Moderate-to-high purposeful content density without tiny labels.",
            "colorHierarchy": "Light base plus distinct lavender, mint, yellow, and coral roles.",
            "moduleRhythm": "One large feature module followed by compact rows and a persistent bottom navigation.",
            "assetIntegration": "Product-relevant visual objects or authored cards sit inside content modules.",
            "typeHierarchy": "Confident sans display scale paired with compact readable interface text.",
            "navigationTreatment": "Native top context and one persistent bottom destination bar.",
            "surfaceDepth": "Tonal color blocks and restrained depth rather than decorative glass.",
            "deviceTreatment": "Consistent safe-area treatment, device scale, and light board presentation.",
            "evidenceIds": ["RF1", "RF2", "RF3"]
        },
        "referenceField": references,
        "antiConvergence": ["poster-first hierarchy", "duplicate navigation", "hero copy above routine controls"],
        "antiDefault": {
            "bannedDefaults": ["warm paper plus editorial serif", "purple-blue glass dashboard", "anonymous white card stack"],
            "requiredCarryovers": ["light board presentation", "purposeful color modules", "real bottom navigation", "readable product density"],
            "fallbackRule": "If a token or asset is missing, preserve the selected system and stop for a decision; never invent a new theme."
        },
        "candidates": candidates,
        "previewSet": [
            {"id": "PR1", "directionId": "VD1", "model": "imagegen2", "imagePath": "concepts/margin/direction-previews/VD1.png", "promptPath": "concepts/margin/direction-previews/VD1.prompt.md", "standalonePaths": ["concepts/margin/direction-previews/VD1-today.png", "concepts/margin/direction-previews/VD1-editor.png", "concepts/margin/direction-previews/VD1-volume.png"], "boardPath": "concepts/margin/direction-previews/VD1-board.png", "status": "revised", "inspected": True, "notes": "Readable native preview after one targeted revision."},
            {"id": "PR2", "directionId": "VD2", "model": "imagegen2", "imagePath": "concepts/margin/direction-previews/VD2.png", "promptPath": "concepts/margin/direction-previews/VD2.prompt.md", "standalonePaths": ["concepts/margin/direction-previews/VD2-today.png", "concepts/margin/direction-previews/VD2-editor.png", "concepts/margin/direction-previews/VD2-volume.png"], "boardPath": "concepts/margin/direction-previews/VD2-board.png", "status": "generated", "inspected": True, "notes": "Like-for-like object-led preview inspected at full detail."},
            {"id": "PR3", "directionId": "VD3", "model": "imagegen2", "imagePath": "concepts/margin/direction-previews/VD3.png", "promptPath": "concepts/margin/direction-previews/VD3.prompt.md", "standalonePaths": ["concepts/margin/direction-previews/VD3-today.png", "concepts/margin/direction-previews/VD3-editor.png", "concepts/margin/direction-previews/VD3-volume.png"], "boardPath": "concepts/margin/direction-previews/VD3-board.png", "status": "generated", "inspected": True, "notes": "Like-for-like spatial preview inspected at full detail."},
        ],
        "selectionStatus": "user-selected",
        "selectionSource": "user",
        "chosenDirectionId": "VD2",
        "selectionRationale": "The user selected VD2 because its tactile object language best supports repeated one-handed writing without losing native clarity.",
        "visualLock": {
            "status": "locked",
            "directionId": "VD2",
            "selectionSource": "user",
            "styleFamily": "Tactile Object Utility",
            "referenceIds": ["RF1", "RF2"],
            "themeVariant": "object-rich-dark",
            "fallbackPolicy": "Preserve the selected system and stop for a decision when a required token or asset is missing."
        },
        "expressionBudget": {
            "interactionSignature": "Saving carries the current page into the same row in Volume.",
            "visualSignature": "One restrained page-edge cue marks continuity.",
            "materialSystem": "Flat paper edge and stable ink without book-page imitation.",
            "motionGrammar": "Short interruptible settling motion with a direct Reduce Motion replacement.",
            "decorativeMotifs": ["page edge", "cursor tick"],
            "delightMoment": "The saved page becomes visibly durable without celebration or delay.",
            "restraintRules": "Display treatments collapse under keyboard, large text, and repeated use."
        },
        "delightThesis": "Saving should make a private thought feel safely placed through continuity and touch.",
        "tests": {
            "appLikeness": "Without a device frame, controls, content, and state still read as operable UI.",
            "thumbReach": "Frequent actions are reachable and every gesture has a visible alternative.",
            "hundredthUse": "Introductory copy collapses; no oversized statement repeats daily.",
            "stateContinuity": "Before, editing, saving, interruption, and archive preserve one page identity.",
            "nativeTask": "Navigation, input, recovery, and destructive actions use recognizable native behavior.",
            "accessibilityPressure": "Large text reflows, keyboard does not hide actions, and motion has an equivalent."
        },
    }


class ValidatorRegressionTests(unittest.TestCase):
    def assert_passes(self, validator, artifact):
        result = run(PYTHON, validator, artifact)
        self.assertEqual(result.returncode, 0, result.stdout + result.stderr)
        self.assertIn("PASS", result.stdout)

    def assert_rejects(self, validator, data):
        with tempfile.TemporaryDirectory() as temp_dir:
            path = Path(temp_dir) / "invalid.json"
            path.write_text(json.dumps(data, ensure_ascii=False), encoding="utf-8")
            result = run(PYTHON, validator, path)
            output = result.stdout + result.stderr
            self.assertNotEqual(result.returncode, 0, output)
            self.assertIn("FAIL", output)

    def test_all_current_artifacts_pass(self):
        self.assert_passes(VALIDATORS["design_dna"], ARTIFACTS["finch_dna"])
        self.assert_passes(VALIDATORS["design_dna"], ARTIFACTS["locket_dna"])
        self.assert_passes(VALIDATORS["product_brief"], ARTIFACTS["product_brief"])
        self.assert_passes(VALIDATORS["ux"], ARTIFACTS["ux"])
        self.assert_passes(VALIDATORS["ui"], ARTIFACTS["ui"])
        self.assert_passes(VALIDATORS["review"], ARTIFACTS["review"])
        self.assert_passes(VALIDATORS["package"], ARTIFACTS["package"])
        self.assert_passes(VALIDATORS["product_brief"], ARTIFACTS["margin_product_brief"])
        self.assert_passes(VALIDATORS["ux"], ARTIFACTS["margin_ux"])
        self.assert_passes(VALIDATORS["ui"], ARTIFACTS["margin_ui"])
        self.assert_passes(VALIDATORS["review"], ARTIFACTS["margin_review"])
        self.assert_passes(VALIDATORS["package"], ARTIFACTS["margin_package"])
        self.assert_passes(VALIDATORS["evaluation_cases"], ARTIFACTS["evaluation_cases"])

    def test_design_dna_rejects_unknown_token_origin(self):
        data = copy.deepcopy(load(ARTIFACTS["locket_dna"]))
        data["visual"]["colorTokens"][0]["origin"] = "fabricated"
        self.assert_rejects(VALIDATORS["design_dna"], data)

    def test_product_brief_rejects_unknown_mode(self):
        data = copy.deepcopy(load(ARTIFACTS["product_brief"]))
        data["meta"]["briefMode"] = "guess"
        self.assert_rejects(VALIDATORS["product_brief"], data)

    def test_product_brief_rejects_invalid_claim_status(self):
        data = copy.deepcopy(load(ARTIFACTS["margin_product_brief"]))
        data["problem"]["status"] = "fabricated"
        self.assert_rejects(VALIDATORS["product_brief"], data)

    def test_product_brief_rejects_unknown_source_reference(self):
        data = copy.deepcopy(load(ARTIFACTS["margin_product_brief"]))
        data["problem"]["sources"] = ["S999"]
        self.assert_rejects(VALIDATORS["product_brief"], data)

    def test_product_brief_rejects_empty_core_loop(self):
        data = copy.deepcopy(load(ARTIFACTS["margin_product_brief"]))
        data["productMechanism"]["coreLoop"] = []
        self.assert_rejects(VALIDATORS["product_brief"], data)

    def test_ux_rejects_broken_traceability(self):
        data = copy.deepcopy(load(ARTIFACTS["ux"]))
        data["traceability"][0]["screenIds"] = ["S999"]
        self.assert_rejects(VALIDATORS["ux"], data)

    def test_ux_rejects_invalid_requirement_priority(self):
        data = copy.deepcopy(load(ARTIFACTS["margin_ux"]))
        data["requirements"][0]["priority"] = "critical"
        self.assert_rejects(VALIDATORS["ux"], data)

    def test_ux_rejects_invalid_flow_node_type(self):
        data = copy.deepcopy(load(ARTIFACTS["margin_ux"]))
        data["flows"][0]["nodes"][0]["type"] = "magic"
        self.assert_rejects(VALIDATORS["ux"], data)

    def test_ux_rejects_unknown_state_owner(self):
        data = copy.deepcopy(load(ARTIFACTS["margin_ux"]))
        data["stateMatrix"][0]["ownerIds"] = ["S999"]
        self.assert_rejects(VALIDATORS["ux"], data)

    def test_ux_rejects_impossible_object_transition(self):
        data = copy.deepcopy(load(ARTIFACTS["margin_ux"]))
        data["objects"][0]["transitions"][0]["to"] = "ghost"
        self.assert_rejects(VALIDATORS["ux"], data)

    def test_ui_rejects_false_state_coverage(self):
        data = copy.deepcopy(load(ARTIFACTS["ui"]))
        data["coverage"][0]["coveredStateIds"].remove("ST17")
        self.assert_rejects(VALIDATORS["ui"], data)

    def test_ui_rejects_invalid_platform(self):
        data = copy.deepcopy(load(ARTIFACTS["margin_ui"]))
        data["meta"]["platform"] = "web"
        self.assert_rejects(VALIDATORS["ui"], data)

    def test_ui_rejects_non_array_component_token_refs(self):
        data = copy.deepcopy(load(ARTIFACTS["margin_ui"]))
        data["components"][0]["tokenIds"] = "T1"
        self.assert_rejects(VALIDATORS["ui"], data)

    def test_ui_rejects_non_array_state_actions(self):
        data = copy.deepcopy(load(ARTIFACTS["margin_ui"]))
        data["screens"][0]["stateSpecs"][0]["actions"] = "start"
        self.assert_rejects(VALIDATORS["ui"], data)

    def test_ui_accepts_valid_visual_exploration(self):
        data = copy.deepcopy(load(ARTIFACTS["margin_ui"]))
        data["visualExploration"] = valid_mobile_visual_exploration()
        with tempfile.TemporaryDirectory() as temp_dir:
            path = Path(temp_dir) / "valid-visual-exploration.json"
            path.write_text(json.dumps(data, ensure_ascii=False), encoding="utf-8")
            self.assert_passes(VALIDATORS["ui"], path)

    def test_ui_accepts_preview_gate_before_user_choice(self):
        data = copy.deepcopy(load(ARTIFACTS["margin_ui"]))
        data["visualExploration"] = valid_mobile_visual_exploration()
        exploration = data["visualExploration"]
        exploration["selectionStatus"] = "awaiting-user-selection"
        exploration["selectionSource"] = "pending"
        exploration["chosenDirectionId"] = ""
        exploration["selectionRationale"] = "Awaiting explicit user choice."
        exploration["visualLock"] = {
            "status": "unlocked",
            "directionId": "pending",
            "selectionSource": "pending",
            "styleFamily": "pending",
            "referenceIds": ["RF1", "RF2", "RF3"],
            "themeVariant": "pending",
            "fallbackPolicy": "Do not render a downstream system until the user chooses one direction.",
        }
        with tempfile.TemporaryDirectory() as temp_dir:
            path = Path(temp_dir) / "awaiting-user-selection.json"
            path.write_text(json.dumps(data, ensure_ascii=False), encoding="utf-8")
            self.assert_passes(VALIDATORS["ui"], path)

    def test_ui_rejects_non_mobile_reference_balance(self):
        data = copy.deepcopy(load(ARTIFACTS["margin_ui"]))
        data["visualExploration"] = valid_mobile_visual_exploration()
        data["visualExploration"]["referenceField"][2]["kind"] = "graphic-tradition"
        self.assert_rejects(VALIDATORS["ui"], data)

    def test_ui_rejects_posterized_chosen_direction(self):
        data = copy.deepcopy(load(ARTIFACTS["margin_ui"]))
        data["visualExploration"] = valid_mobile_visual_exploration()
        data["visualExploration"]["candidates"][1]["posterizationRisk"] = "high"
        self.assert_rejects(VALIDATORS["ui"], data)

    def test_ui_rejects_chosen_direction_below_native_gate(self):
        data = copy.deepcopy(load(ARTIFACTS["margin_ui"]))
        data["visualExploration"] = valid_mobile_visual_exploration()
        data["visualExploration"]["candidates"][1]["scores"]["nativeBehavior"] = 3
        self.assert_rejects(VALIDATORS["ui"], data)

    def test_ui_accepts_user_selected_direction_without_auto_ranking(self):
        data = copy.deepcopy(load(ARTIFACTS["margin_ui"]))
        data["visualExploration"] = valid_mobile_visual_exploration()
        data["visualExploration"]["chosenDirectionId"] = "VD1"
        data["visualExploration"]["visualLock"]["directionId"] = "VD1"
        data["visualExploration"]["visualLock"]["styleFamily"] = "Colorful Content Utility"
        data["visualExploration"]["visualLock"]["referenceIds"] = ["RF1", "RF2", "RF3"]
        data["visualExploration"]["visualLock"]["themeVariant"] = "reference-rich-modular"
        with tempfile.TemporaryDirectory() as temp_dir:
            path = Path(temp_dir) / "user-selected-direction.json"
            path.write_text(json.dumps(data, ensure_ascii=False), encoding="utf-8")
            self.assert_passes(VALIDATORS["ui"], path)

    def test_ui_rejects_automatic_selection_source(self):
        data = copy.deepcopy(load(ARTIFACTS["margin_ui"]))
        data["visualExploration"] = valid_mobile_visual_exploration()
        data["visualExploration"]["selectionSource"] = "automatic"
        self.assert_rejects(VALIDATORS["ui"], data)

    def test_ui_rejects_incomplete_preview_trio(self):
        data = copy.deepcopy(load(ARTIFACTS["margin_ui"]))
        data["visualExploration"] = valid_mobile_visual_exploration()
        data["visualExploration"]["previewSet"] = data["visualExploration"]["previewSet"][:2]
        self.assert_rejects(VALIDATORS["ui"], data)

    def test_ui_rejects_shallow_replace_visual_exploration(self):
        data = copy.deepcopy(load(ARTIFACTS["margin_ui"]))
        data["visualExploration"] = {
            "mode": "replace",
            "intensity": "bold",
            "productMechanism": "Write a page.",
            "usageScene": "Mobile.",
            "categoryRut": "Generic journal.",
            "referenceFamilies": ["editorial"],
            "antiConvergence": [],
            "candidates": [],
            "chosenDirectionId": "VD1",
            "selectionRationale": "Looks nice.",
            "expressionBudget": {},
            "delightThesis": "Be delightful.",
            "tests": {},
        }
        self.assert_rejects(VALIDATORS["ui"], data)

    def test_review_rejects_pass_with_open_p1(self):
        data = copy.deepcopy(load(ARTIFACTS["review"]))
        data["decision"]["result"] = "pass"
        self.assert_rejects(VALIDATORS["review"], data)

    def test_review_rejects_invalid_finding_status(self):
        data = copy.deepcopy(load(ARTIFACTS["margin_review"]))
        data["findings"][2]["status"] = "vanished"
        self.assert_rejects(VALIDATORS["review"], data)

    def test_review_rejects_missing_decision_conditions(self):
        data = copy.deepcopy(load(ARTIFACTS["margin_review"]))
        del data["decision"]["conditions"]
        self.assert_rejects(VALIDATORS["review"], data)

    def test_review_allows_fixed_p0_in_regression_result(self):
        data = copy.deepcopy(load(ARTIFACTS["margin_review"]))
        data["findings"][2]["severity"] = "P0"
        data["findings"][2]["blocker"] = True
        data["findings"][2]["status"] = "fixed"
        with tempfile.TemporaryDirectory() as temp_dir:
            path = Path(temp_dir) / "fixed-p0.json"
            path.write_text(json.dumps(data, ensure_ascii=False), encoding="utf-8")
            self.assert_passes(VALIDATORS["review"], path)

    def test_package_rejects_embedded_tampering(self):
        data = copy.deepcopy(load(ARTIFACTS["package"]))
        data["artifacts"]["uiDesign"]["data"]["confidence"] = "tampered"
        self.assert_rejects(VALIDATORS["package"], data)

    def test_package_rejects_rehashed_data_that_differs_from_source(self):
        data = copy.deepcopy(load(ARTIFACTS["package"]))
        data["artifacts"]["uiDesign"]["data"]["confidence"] = "tampered"
        canonical = lambda value: json.dumps(
            value, ensure_ascii=False, sort_keys=True, separators=(",", ":")
        ).encode("utf-8")
        data["artifacts"]["uiDesign"]["dataSha256"] = hashlib.sha256(
            canonical(data["artifacts"]["uiDesign"]["data"])
        ).hexdigest()
        pairs = [
            f"{key}:{artifact['dataSha256']}"
            for key, artifact in sorted(data["artifacts"].items())
        ]
        data["integrity"]["aggregateSha256"] = hashlib.sha256(
            "\n".join(pairs).encode("utf-8")
        ).hexdigest()
        self.assert_rejects(VALIDATORS["package"], data)

    def test_package_builder_round_trip(self):
        with tempfile.TemporaryDirectory() as temp_dir:
            output = Path(temp_dir) / "design-package.json"
            builder = ROOT / "shared/scripts/build_design_package.py"
            result = run(
                PYTHON, builder,
                "--product-brief", ARTIFACTS["product_brief"],
                "--design-dna", ARTIFACTS["locket_dna"],
                "--ux-architecture", ARTIFACTS["ux"],
                "--ui-design", ARTIFACTS["ui"],
                "--review", ARTIFACTS["review"],
                "--output", output,
                "--package-id", "round-trip-test",
            )
            self.assertEqual(result.returncode, 0, result.stdout + result.stderr)
            self.assert_passes(VALIDATORS["package"], output)
            package = load(output)
            self.assertEqual(package["qualityGates"]["reviewResult"], "conditional-pass")
            self.assertEqual(package["qualityGates"]["openP1Count"], 4)

    def test_margin_package_builder_round_trip(self):
        with tempfile.TemporaryDirectory() as temp_dir:
            output = Path(temp_dir) / "design-package.json"
            builder = ROOT / "shared/scripts/build_design_package.py"
            result = run(
                PYTHON, builder,
                "--product-brief", ARTIFACTS["margin_product_brief"],
                "--design-dna", ARTIFACTS["finch_dna"],
                "--ux-architecture", ARTIFACTS["margin_ux"],
                "--ui-design", ARTIFACTS["margin_ui"],
                "--review", ARTIFACTS["margin_review"],
                "--output", output,
                "--package-id", "margin-round-trip-test",
            )
            self.assertEqual(result.returncode, 0, result.stdout + result.stderr)
            self.assert_passes(VALIDATORS["package"], output)
            package = load(output)
            self.assertEqual(package["meta"]["productName"], "Margin")
            self.assertEqual(package["qualityGates"]["reviewScore"], 90)
            self.assertEqual(package["qualityGates"]["openP1Count"], 3)

    def test_consistency_comparator_self_check(self):
        with tempfile.TemporaryDirectory() as temp_dir:
            output = Path(temp_dir) / "comparison.json"
            comparator = ROOT / "shared/scripts/compare_design_packages.py"
            result = run(
                PYTHON, comparator,
                ARTIFACTS["margin_package"],
                ARTIFACTS["margin_package"],
                "--output-json", output,
            )
            self.assertEqual(result.returncode, 0, result.stdout + result.stderr)
            report = load(output)
            self.assertEqual(report["decision"]["result"], "pass")
            self.assertEqual(report["decision"]["score"], 100.0)
            self.assertIn("does not prove", report["decision"]["interpretation"])

    def test_evaluation_case_rejects_missing_stress_coverage(self):
        data = copy.deepcopy(load(ARTIFACTS["evaluation_cases"]))
        data["cases"][0]["requiredStressors"] = ["only one stressor"]
        self.assert_rejects(VALIDATORS["evaluation_cases"], data)

    def test_evaluation_case_rejects_missing_analysis_dependency(self):
        data = copy.deepcopy(load(ARTIFACTS["evaluation_cases"]))
        data["cases"][0]["skillsUnderTest"].remove("analyze-mobile-ui")
        self.assert_rejects(VALIDATORS["evaluation_cases"], data)

    def test_release_bundle_is_deterministic_and_valid(self):
        with tempfile.TemporaryDirectory() as temp_dir:
            first = Path(temp_dir) / "first.zip"
            second = Path(temp_dir) / "second.zip"
            builder = ROOT / "shared/scripts/build_release_bundle.py"
            validator = ROOT / "shared/scripts/validate_release_bundle.py"
            arguments = ["--version", "0.1.0-alpha.1", "--release-date", "2026-08-05"]
            first_run = run(PYTHON, builder, *arguments, "--output", first)
            second_run = run(PYTHON, builder, *arguments, "--output", second)
            self.assertEqual(first_run.returncode, 0, first_run.stdout + first_run.stderr)
            self.assertEqual(second_run.returncode, 0, second_run.stdout + second_run.stderr)
            self.assertEqual(first.read_bytes(), second.read_bytes())
            validation = run(PYTHON, validator, first)
            self.assertEqual(validation.returncode, 0, validation.stdout + validation.stderr)
            self.assertIn("PASS", validation.stdout)
            with zipfile.ZipFile(first) as archive:
                manifest = json.loads(archive.read("mobile-design-os/release-manifest.json"))
            self.assertEqual(manifest["release"]["version"], "0.1.0-alpha.1")
            self.assertEqual(len(manifest["skills"]), 12)

    def test_release_bundle_rejects_unsafe_archive_path(self):
        with tempfile.TemporaryDirectory() as temp_dir:
            archive_path = Path(temp_dir) / "unsafe.zip"
            with zipfile.ZipFile(archive_path, "w") as archive:
                archive.writestr("../escape.txt", "unsafe")
            validator = ROOT / "shared/scripts/validate_release_bundle.py"
            result = run(PYTHON, validator, archive_path)
            self.assertNotEqual(result.returncode, 0, result.stdout + result.stderr)
            self.assertIn("unsafe archive entry", result.stdout + result.stderr)


class RepositoryIntegrityTests(unittest.TestCase):
    def test_all_skills_validate(self):
        validator = Path("/Users/jasoncao/.codex/skills/.system/skill-creator/scripts/quick_validate.py")
        for skill in sorted((ROOT / "skills").iterdir()):
            if skill.is_dir():
                result = run(PYTHON, validator, skill)
                output = result.stdout + result.stderr
                if result.returncode and "No module named 'yaml'" in output:
                    skill_text = (skill / "SKILL.md").read_text(encoding="utf-8")
                    self.assertRegex(skill_text, rf"(?m)^name: {re.escape(skill.name)}$", skill)
                    self.assertRegex(skill_text, r"(?m)^description: .+", skill)
                    self.assertTrue((skill / "agents/openai.yaml").is_file(), skill)
                    continue
                self.assertEqual(result.returncode, 0, f"{skill}: {output}")

    def test_skill_default_prompts_explicitly_invoke_their_skill(self):
        for skill in sorted((ROOT / "skills").iterdir()):
            if not skill.is_dir():
                continue
            metadata = (skill / "agents/openai.yaml").read_text(encoding="utf-8")
            self.assertIn(
                f"${skill.name}",
                metadata,
                f"{skill}: interface.default_prompt must explicitly mention ${skill.name}",
            )

    def test_mobile_design_os_run_manifest_contract(self):
        validator = ROOT / "skills/mobile-design-os/scripts/validate_design_run.py"
        template = ROOT / "skills/mobile-design-os/assets/design-run-template.json"
        valid = run(PYTHON, validator, template)
        self.assertEqual(valid.returncode, 0, valid.stdout + valid.stderr)
        self.assertIn("PASS", valid.stdout)

        broken = load(template)
        broken["stages"][0]["status"] = "complete"
        broken["stages"][0]["validation"]["status"] = "pass"
        with tempfile.TemporaryDirectory() as temp_dir:
            broken_path = Path(temp_dir) / "design-run.json"
            broken_path.write_text(json.dumps(broken), encoding="utf-8")
            invalid = run(PYTHON, validator, broken_path, "--root", temp_dir)
        self.assertNotEqual(invalid.returncode, 0, invalid.stdout + invalid.stderr)
        self.assertIn("complete but has no outputs", invalid.stdout)

    def test_original_benchmark_definitions_are_isolated_and_complete(self):
        cases = {
            "digital-passport-memory": "digital-passport-memory.md",
            "bamboo-cicada-simulator": "bamboo-cicada-simulator.md",
        }
        for case, criteria_name in cases.items():
            benchmark = ROOT / "benchmarks" / case
            prompt = (benchmark / "prompt.md").read_text(encoding="utf-8")
            sources = (benchmark / "sources.md").read_text(encoding="utf-8")
            criteria = ROOT / "evaluations/expected-criteria" / criteria_name
            self.assertIn("$mobile-design-os", prompt)
            self.assertIn("exactly three", prompt)
            self.assertGreaterEqual(len(sources.splitlines()), 8)
            self.assertTrue(criteria.is_file(), criteria)
            self.assertNotIn("expected-criteria", prompt)
        bamboo_criteria = (ROOT / "evaluations/expected-criteria/bamboo-cicada-simulator.md").read_text(encoding="utf-8")
        self.assertIn("Physical-device checks", bamboo_criteria)

    def test_evidence_hashes_match_manifests(self):
        pattern = re.compile(r"\| E\d+ \| `([^`]+)` \|.*?\| `([0-9a-f]{64})` \|")
        checked = 0
        for manifest in (ROOT / "benchmarks").glob("*/evidence/manifest.md"):
            for relative, expected in pattern.findall(manifest.read_text(encoding="utf-8")):
                path = (manifest.parent / relative).resolve()
                self.assertTrue(path.exists(), path)
                self.assertEqual(hashlib.sha256(path.read_bytes()).hexdigest(), expected, path)
                checked += 1
        self.assertEqual(checked, 22)

    def test_local_markdown_links_resolve(self):
        pattern = re.compile(r"\[[^\]]*\]\(([^)]+)\)")
        checked = 0
        for markdown in ROOT.rglob("*.md"):
            relative = markdown.relative_to(ROOT)
            if any(part in {"node_modules", "dist"} for part in relative.parts):
                continue
            for target in pattern.findall(markdown.read_text(encoding="utf-8")):
                if target.startswith(("http://", "https://", "chatgpt-", "mailto:", "#")):
                    continue
                target = target.strip("<>").split("#", 1)[0]
                if not target:
                    continue
                path = Path(target) if target.startswith("/") else markdown.parent / target
                self.assertTrue(path.exists(), f"{relative} -> {target}")
                checked += 1
        self.assertGreater(checked, 30)

    def test_no_unresolved_todo_in_runtime_artifacts(self):
        pattern = re.compile(r"TODO|FIXME|XXX|\[TODO")
        roots = [ROOT / "skills", ROOT / "benchmark-results", ROOT / "shared"]
        offenders = []
        for base in roots:
            for path in base.rglob("*"):
                if path.is_file() and path.suffix in {".md", ".json", ".py", ".yaml"}:
                    if pattern.search(path.read_text(encoding="utf-8")):
                        offenders.append(str(path.relative_to(ROOT)))
        self.assertEqual(offenders, [])


if __name__ == "__main__":
    unittest.main()
