---
title: Releasing packages
audience: contributing
---

# Releasing packages

## Per-repository steps

1. Bump the version and update the changelog in the repository you are releasing.
2. Run the repository gate, the package dry run and the browser matrix.
3. Tag the release; the tag-triggered workflow publishes with provenance through OIDC.
4. Verify the published artifact with the released-artifact canary.

## Publish order

1. `@jst-stack/eslint-plugin-architecture` and `@jst-stack/eslint-plugin-quality`.
2. `@jst-stack/eslint-plugin`, the compatibility bundle that re-exports both.
3. `@jst-stack/mcp`.
4. `create-jst`, whose compatibility range must already include the published plugin versions.
5. The template tag the CLI references.

Publishing the CLI before the plugin range exists would let the initializer install a version the compatibility manifest does not name.

## Rollback path

An npm version is immutable, so a rollback is a new patch release that restores the previous behaviour. Deprecate the broken version with a message naming the fixed version. Never unpublish, and never move a tag that a compatibility row points at.
