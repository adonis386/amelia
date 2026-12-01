# Release bundle manifest schema

Use schema version `0.1.0`. The manifest is stored at `mobile-design-os/release-manifest.json` inside the ZIP.

```json
{
  "schemaVersion": "0.1.0",
  "release": {},
  "skills": [],
  "files": [],
  "integrity": {}
}
```

## Release

- `name`: `mobile-design-os`.
- `version`: caller-supplied semantic pre-release version.
- `releaseDate`: ISO date supplied by the builder.
- `channel`: `internal-alpha` until public release gates pass.
- `license`: `MIT` for public source and newly built release bundles.

## Skills

One record for each required skill with `name`, archive-relative `path`, and `fileCount`.

## Files

One record for every payload file except the manifest itself. Each record has archive-relative `path`, byte `size`, and lowercase SHA-256 `sha256`.

## Integrity

- `fileCount`: number of file records.
- `aggregateSha256`: SHA-256 of newline-joined `path:sha256` pairs sorted by path.

The archive must contain exactly the manifest plus the declared payload files. Absolute paths, parent traversal, backslash paths, symlinks, duplicate names, and undeclared files are invalid.
