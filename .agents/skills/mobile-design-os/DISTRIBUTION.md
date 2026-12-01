# Mobile Design OS distribution

Mobile Design OS is distributed as a public Agent Skills repository. The recommended path uses the open `skills` CLI so installs remain simple, updateable, and visible to the skills ecosystem.

## Recommended install

Install the complete system:

```bash
npx skills add Xinvtech/mobile-design-os --skill '*'
```

Users invoke the `$mobile-design-os` coordinator, which routes work to the installed specialist skills required by an end-to-end mobile design task.

## Other install modes

Choose skills and a target interactively:

```bash
npx skills add Xinvtech/mobile-design-os
```

Install only an individual specialist when an end-to-end workflow is not needed, for example:

```bash
npx skills add Xinvtech/mobile-design-os --skill analyze-mobile-ui
```

Agent-specific and global flags may be added by users who intentionally want those installation scopes. The public quickstart avoids forcing either choice.

## Manual or archived installation

Release archives contain twelve self-contained skill directories plus optional shared Design Package tools.

1. Extract the archive into a temporary folder.
2. Copy the selected folders inside `skills/` into the target agent's skills directory.
3. Restart or reload the agent so it discovers the new metadata.
4. Confirm that `$mobile-design-os` appears as the end-to-end coordinator.

Do not merge the contents of the twelve folders. Each folder is an independent skill and must retain its internal paths.

## Verify an archive

```bash
python3 shared/scripts/validate_release_bundle.py path/to/mobile-design-os-skills.zip
```

The validator checks archive path safety, payload hashes and sizes, aggregate integrity, required files, and each extracted skill's structure.

## Shared tools

The optional `shared/` directory contains Design Package schemas, builders, validators, and repeat-run comparison tools. These files are useful for structured handoff and evaluation but are not required for individual skill discovery.

## Release boundary

Mobile Design OS is distributed as an evidence-limited public preview under the [MIT License](LICENSE). Passing repository or archive validators does not establish visual quality, accessibility compliance, implementation correctness, production readiness, or independent evaluation.
