#!/usr/bin/env python3
"""Build a deterministic ZIP for the Mobile Design OS skills."""

import argparse
import hashlib
import json
import os
import re
import subprocess
import sys
import zipfile
from pathlib import Path


ROOT = Path(__file__).resolve().parents[2]
SKILLS = [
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
]
SHARED_FILES = [
    "LICENSE",
    "requirements.txt",
    "shared/schemas/design-package-schema.md",
    "shared/schemas/design-package.schema.json",
    "shared/schemas/release-manifest-schema.md",
    "shared/scripts/build_design_package.py",
    "shared/scripts/build_extended_contracts.py",
    "shared/scripts/validate_design_package.py",
    "shared/scripts/compare_design_packages.py",
]
ARCHIVE_ROOT = "mobile-design-os"
MANIFEST_PATH = f"{ARCHIVE_ROOT}/release-manifest.json"
FIXED_ZIP_TIME = (1980, 1, 1, 0, 0, 0)


def sha256(data):
    return hashlib.sha256(data).hexdigest()


def archive_info(name):
    info = zipfile.ZipInfo(name, date_time=FIXED_ZIP_TIME)
    info.compress_type = zipfile.ZIP_DEFLATED
    info.create_system = 3
    info.external_attr = 0o100644 << 16
    return info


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


def validate_skills():
    validator = quick_validate_path()
    for name in SKILLS:
        path = ROOT / "skills" / name
        basic_error = basic_skill_validation(path, name)
        if basic_error:
            raise RuntimeError(f"{name} failed skill validation: {basic_error}")
        if validator is not None:
            result = subprocess.run([sys.executable, str(validator), str(path)], cwd=ROOT, text=True, capture_output=True)
            output = result.stdout + result.stderr
            if result.returncode and "No module named 'yaml'" not in output:
                raise RuntimeError(f"{name} failed Skill Creator validation:\n{output}")


def collect_payload():
    payload = {}
    skill_counts = {}
    for name in SKILLS:
        directory = ROOT / "skills" / name
        count = 0
        for path in sorted(directory.rglob("*")):
            if not path.is_file() or "__pycache__" in path.parts or path.name == ".DS_Store":
                continue
            archive_path = f"{ARCHIVE_ROOT}/skills/{name}/{path.relative_to(directory).as_posix()}"
            payload[archive_path] = path.read_bytes()
            count += 1
        skill_counts[name] = count
    for relative in SHARED_FILES:
        path = ROOT / relative
        if not path.is_file():
            raise RuntimeError(f"Missing shared release file: {relative}")
        payload[f"{ARCHIVE_ROOT}/{relative}"] = path.read_bytes()
    payload[f"{ARCHIVE_ROOT}/INSTALL.md"] = (ROOT / "DISTRIBUTION.md").read_bytes()
    return payload, skill_counts


def build_manifest(payload, skill_counts, version, release_date):
    files = [
        {"path": path, "size": len(data), "sha256": sha256(data)}
        for path, data in sorted(payload.items())
    ]
    pairs = "\n".join(f"{item['path']}:{item['sha256']}" for item in files).encode("utf-8")
    return {
        "schemaVersion": "0.1.0",
        "release": {
            "name": "mobile-design-os",
            "version": version,
            "releaseDate": release_date,
            "channel": "internal-alpha",
            "license": "MIT",
        },
        "skills": [
            {"name": name, "path": f"{ARCHIVE_ROOT}/skills/{name}", "fileCount": skill_counts[name]}
            for name in SKILLS
        ],
        "files": files,
        "integrity": {"fileCount": len(files), "aggregateSha256": sha256(pairs)},
    }


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--version", required=True)
    parser.add_argument("--release-date", required=True)
    parser.add_argument("--output", required=True)
    args = parser.parse_args()
    if not re.fullmatch(r"\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?", args.version):
        parser.error("--version must be a semantic version such as 0.1.0-alpha.1")
    if not re.fullmatch(r"\d{4}-\d{2}-\d{2}", args.release_date):
        parser.error("--release-date must use YYYY-MM-DD")

    validate_skills()
    payload, skill_counts = collect_payload()
    manifest = build_manifest(payload, skill_counts, args.version, args.release_date)
    manifest_bytes = (json.dumps(manifest, ensure_ascii=False, indent=2) + "\n").encode("utf-8")

    output = Path(args.output)
    output.parent.mkdir(parents=True, exist_ok=True)
    with zipfile.ZipFile(output, "w", compression=zipfile.ZIP_DEFLATED, compresslevel=9) as archive:
        for path, data in sorted({**payload, MANIFEST_PATH: manifest_bytes}.items()):
            archive.writestr(archive_info(path), data)
    print(f"BUILT: {output} ({len(SKILLS)} skills, {len(payload)} payload files, {args.version})")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
