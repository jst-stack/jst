---
title: Security
audience: operations
---

# Security

## Audience

An operator or maintainer responsible for the supply chain of a JST product.

## Prerequisites

Write access to the repository settings and to the dependency automation configuration.

## Procedure

A production advisory is upgraded, never waived. When an advisory affects a production dependency, the fix is a version bump through the supported compatibility range, or a documented decision record when no fix exists yet.

Dependency updates run through automation, not through ad-hoc lockfile edits. A pull request from the update bot runs the same fast gate as a human change; a red gate blocks the update.

The supply-chain posture is: npm provenance on every published package, immutable release tags, CodeQL and dependency review on pull requests, and a production dependency audit as part of the release gate. Trusted publishing uses OIDC, so no long-lived registry token exists in the repository.

## Verification

`npm run audit:production` reports no advisory, and the security workflow is green on the default branch.
