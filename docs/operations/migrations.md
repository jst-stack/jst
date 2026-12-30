---
title: Migrations
audience: operations
---

# Migrations

## Audience

A maintainer or developer moving an existing project or an existing documentation URL to the current layout.

## Prerequisites

A passing gate on the current version, so the migration starts from a known state.

## Procedure

The current migration path for a project is the initializer migration command:

```bash
npx jst migrate
```

The command rewrites the policy file, the slice file names and the import paths the current plugin expects, and reports every file it could not migrate instead of guessing.

The redirect policy for documentation URLs is: a moved page leaves a meta-refresh stub with front matter `audience: redirect` and a record in `docs/_redirects.json` naming the old path, the new path and the release after which the stub is removed. A stub without a record, a record without a stub and a stub past its removal release are each a finding.

## Verification

`npm run check` and `npm run check:docs` both pass after the migration.
