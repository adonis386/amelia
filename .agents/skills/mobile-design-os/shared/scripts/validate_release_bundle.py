#!/usr/bin/env python3
"""Validate a Mobile Design OS release ZIP and each bundled skill."""

import hashlib
import json
import os
import stat
import subprocess
import sys
import tempfile
import zipfile
from pathlib import Path, PurePosixPath


ROOT = Path(__file__).resolve().parents[2]
ARCHIVE_ROOT = "mobile-design-os"
MANIFEST_PATH = f"{ARCHIVE_ROOT}/release-manifest.json"
REQUIRED_SKILLS = {
    "mobile-design-os",
    "analyze-mobile-ui",
    "mobile-reference-research",
    "mobile-product-brief",
    "mobile-ux-architect",
    "mobile-wireframe",
    "mobile-design-system",
    "mobile-ui-design",
    "mobile-prototype",
    "mobile-platform-guidelines",
    "mobile-design-review",
    "mobile-design-to-code",
}
TOP = {"schemaVersion", "release", "skills", "files", "integrity"}


def sha256(data):
    return hashlib.sha256(data).hexdigest()


def safe_name(info):
    name = info.filename
    pure = PurePosixPath(name)
    mode = (info.external_attr >> 16) & 0xFFFF
    return (
        name == pure.as_posix()
        and not pure.is_absolute()
        and ".." not in pure.parts
        and "\\" not in name
        and not stat.S_ISLNK(mode)
    )


def quick_validate_path():
    candidates = []
    if os.environ.get("CODEX_HOME"):
        candidates.append(Path(os.environ["CODEX_HOME"]) / "skills/.system/skill-creator/scripts/quick_validate.py")
    candidates.append(Path.home() / ".codex/skills/.system/skill-creator/scripts/quick_validate.py")
    return next((path for path in candidates if path.is_file()), None)


def basic_skill_validation(skill, expected_name):
    skill_file = skill / "SKILL.md"
    agent_file = skill / "agents/openai.yaml"
    if not skill_file.is_file() or not agent_file.is_file():
        return "required SKILL.md or agents/openai.yaml is missing"
    text = skill_file.read_text(encoding="utf-8")
    if not text.startswith("---\n") or f"\nname: {expected_name}\n" not in text:
        return "SKILL.md frontmatter name is missing or does not match the folder"
    if "\ndescription:" not in text:
        return "SKILL.md frontmatter description is missing"
    return None


def main():
    if len(sys.argv) != 2:
        print("Usage: validate_release_bundle.py <release.zip>")
        return 2
    path = Path(sys.argv[1])
    errors, warnings = [], []
    try:
        archive = zipfile.ZipFile(path)
    except (OSError, zipfile.BadZipFile) as exc:
        print(f"ERROR: {exc}")
        return 1

    with archive:
        infos = archive.infolist()
        names = [info.filename for info in infos if not info.is_dir()]
        if len(names) != len(set(names)):
            errors.append("archive contains duplicate file names")
        for info in infos:
            if not safe_name(info):
                errors.append(f"unsafe archive entry: {info.filename}")
        if MANIFEST_PATH not in names:
            errors.append(f"missing {MANIFEST_PATH}")
            manifest = {}
        else:
            try:
                manifest = json.loads(archive.read(MANIFEST_PATH))
            except (KeyError, UnicodeDecodeError, json.JSONDecodeError) as exc:
                errors.append(f"manifest is unreadable: {exc}")
                manifest = {}

        for key in sorted(TOP - set(manifest)):
            errors.append(f"manifest missing {key}")
        if manifest.get("schemaVersion") != "0.1.0":
            errors.append("manifest schemaVersion must equal 0.1.0")
        release = manifest.get("release", {})
        if release.get("name") != "mobile-design-os":
            errors.append("release.name must equal mobile-design-os")
        if release.get("channel") != "internal-alpha":
            errors.append("release.channel must equal internal-alpha")
        if release.get("license") != "MIT":
            errors.append("release.license must equal MIT")

        skill_records = manifest.get("skills", [])
        skill_names = {item.get("name") for item in skill_records if isinstance(item, dict)}
        if skill_names != REQUIRED_SKILLS:
            errors.append(f"manifest skills must equal {sorted(REQUIRED_SKILLS)}")
        declared = manifest.get("files", [])
        if not isinstance(declared, list):
            errors.append("manifest.files must be an array")
            declared = []
        declared_paths = [item.get("path") for item in declared if isinstance(item, dict)]
        if len(declared_paths) != len(set(declared_paths)):
            errors.append("manifest contains duplicate file paths")
        actual_payload = set(names) - {MANIFEST_PATH}
        if set(declared_paths) != actual_payload:
            errors.append("archive payload differs from manifest.files")
        pairs = []
        for index, item in enumerate(declared):
            if not isinstance(item, dict):
                errors.append(f"manifest.files[{index}] must be an object")
                continue
            file_path = item.get("path")
            if file_path not in actual_payload:
                continue
            data = archive.read(file_path)
            actual_hash = sha256(data)
            if item.get("size") != len(data):
                errors.append(f"size mismatch: {file_path}")
            if item.get("sha256") != actual_hash:
                errors.append(f"sha256 mismatch: {file_path}")
            pairs.append(f"{file_path}:{actual_hash}")
        integrity = manifest.get("integrity", {})
        if integrity.get("fileCount") != len(declared):
            errors.append("integrity.fileCount mismatch")
        if integrity.get("aggregateSha256") != sha256("\n".join(sorted(pairs)).encode("utf-8")):
            errors.append("integrity.aggregateSha256 mismatch")

        for name in REQUIRED_SKILLS:
            prefix = f"{ARCHIVE_ROOT}/skills/{name}/"
            counted = sum(path.startswith(prefix) for path in actual_payload)
            record = next((item for item in skill_records if isinstance(item, dict) and item.get("name") == name), {})
            if record.get("path") != prefix.rstrip("/"):
                errors.append(f"skill path mismatch: {name}")
            if record.get("fileCount") != counted:
                errors.append(f"skill fileCount mismatch: {name}")
            for required in (f"{prefix}SKILL.md", f"{prefix}agents/openai.yaml"):
                if required not in actual_payload:
                    errors.append(f"missing required skill file: {required}")

        if not errors:
            with tempfile.TemporaryDirectory() as temp_dir:
                archive.extractall(temp_dir)
                validator = quick_validate_path()
                for name in sorted(REQUIRED_SKILLS):
                    skill = Path(temp_dir) / ARCHIVE_ROOT / "skills" / name
                    basic_error = basic_skill_validation(skill, name)
                    if basic_error:
                        errors.append(f"{name} failed extracted skill validation: {basic_error}")
                    elif validator is not None:
                        result = subprocess.run(
                            [sys.executable, str(validator), str(skill)],
                            cwd=ROOT, text=True, capture_output=True,
                        )
                        if result.returncode:
                            output = result.stdout + result.stderr
                            if "No module named 'yaml'" in output:
                                warnings.append(f"{name}: optional Skill Creator deep validation skipped because PyYAML is unavailable")
                            else:
                                errors.append(f"{name} failed extracted Skill Creator validation: {output}")

    for message in errors:
        print(f"ERROR: {message}")
    for message in warnings:
        print(f"WARNING: {message}")
    if errors:
        print(f"FAIL: {len(errors)} error(s), {len(warnings)} warning(s)")
        return 1
    print(f"PASS: {len(REQUIRED_SKILLS)} skills, {len(declared)} payload files, integrity verified, {len(warnings)} warning(s)")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
