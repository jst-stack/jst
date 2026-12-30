---
title: Releases
audience: operations
---

# Releases

## Audience

A maintainer running the release train across the ecosystem repositories.

## Prerequisites

Every repository check green on the release candidate, and publish access to the npm scope.

## Procedure

The release train runs in order:

1. Decide the version plan. A breaking change to a rule, a policy field or a documentation URL requires a major; a new rule or field requires a minor; a fix requires a patch.
2. Update the changelogs and regenerate `jst.compatibility.json` so the template tag and the package ranges agree.
3. Run every repository check, the package dry run, the browser matrix and the generated npm and pnpm canary.
4. Publish the ESLint plugin packages and `create-jst` through their tag-triggered OIDC workflows with provenance.
5. Tag the template with the exact version the CLI references.
6. Regenerate the package projections so each rule page still points at the canonical catalog entry.
7. Run the released-artifact canary and update the advertised compatibility row.

Do not replace immutable tags or publish a compatibility row before the released artifacts pass the same gates as local source.

## Verification

The released-artifact canary is green and the compatibility manifest names the published versions.
