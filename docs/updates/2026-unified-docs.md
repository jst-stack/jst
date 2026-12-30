---
title: Unified documentation update
audience: contributing
---

# Unified documentation update

The documentation moved into one home with eight sections, one generated region per derived fact and a check that fails the gate on any divergence.

## What changed

- The flat page set became eight sections: start, concepts, decisions, guides, reference, operations, contributing and ai.
- Reference tables are generated from the rule catalog, the diagnostics export, the task manifest, the policy schema, the initializer help and the layer map.
- Package repositories keep install instructions, release notes and the package API, and point here for rules and configuration.

## Redirect policy

Every moved page leaves a meta-refresh stub at its old path and one record in `docs/_redirects.json` naming the old path, the new path and the release after which the stub is removed. A link to an old path keeps working through the stub for one release.

## Removal date

Stubs created in this update are removed in the release named by their `removeAfter` field. The removal is part of the release checklist: the stub and its record are deleted together, and the documentation check reports a stub without a record and a record without a stub.
