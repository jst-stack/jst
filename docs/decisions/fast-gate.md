---
title: Fast gate
audience: decision
---

# Fast gate

## Context

Documentation drift was discovered during review or after release. A warning mode or a committed baseline makes drift visible without making anyone fix it, and a baseline grows until it covers everything.

## Decision

The documentation check is a gate step in the fast set, positioned after the workspace check. It has no baseline, no warning mode and no suppression: any finding fails the step and the step fails the gate.

## Consequences

A change that edits a policy field without its documentation fails before it can be merged, and the repair text names the file to edit. The cost is that a documentation-only mistake blocks a code change, which is the intended trade.

## Alternatives considered

Running the documentation check only in the release set would keep the fast gate shorter but would let drift accumulate for a release. A baseline would keep the fast gate green and would move the work to a cleanup nobody schedules.
