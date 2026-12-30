---
title: Data boundary
audience: decision
---

# Data boundary

## Context

The data boundary contract names the mapper suffix that marks a mapping function. The schema import was documented in the same contract but no module read it, so a reader who set the field changed nothing.

## Decision

The policy field for the schema import is validated at load time with the same strictness as the mapper suffix, so an empty or missing value fails the policy shape check instead of being ignored. Field documentation records one consumer per policy path.

## Consequences

Every documented policy field has a consumer the documentation check can resolve, which means a field cannot be documented into existence. A future refactor that stops reading the field fails the check instead of silently making the documentation false.

## Alternatives considered

Documenting the field as advisory would keep the schema unchanged but would leave a policy field whose value has no effect, which is the defect that the consumer manifest exists to prevent. Removing the field would break policies that already set it.
