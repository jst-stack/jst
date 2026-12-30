---
title: Redirects
audience: decision
---

# Redirects

## Context

Moving pages breaks every bookmarked link and every link in an issue. Deleting the old page silently is worse than a slow rename, because the reader cannot tell a moved page from a missing one.

## Decision

A moved page leaves a redirect stub at its old path with a meta refresh, a visible link and front matter marking it as a redirect. The stub and the record in the redirect map must agree on the target, and the record carries the release after which the stub is removed.

## Consequences

Links keep working for one release, the link check verifies the target exists, and the redirect check fails when a stub and its record disagree or when a stub outlives its removal release.

## Alternatives considered

Keeping the old page as a copy means two pages answer the same question and drift. Breaking the links immediately is honest but expensive for readers who arrive from a search result.
