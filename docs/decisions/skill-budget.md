---
title: Skill budget
audience: decision
---

# Skill budget

## Context

The agent skill is the text a coding agent reads before every task. Left unbounded it grows into an architecture document that consumes the context the task needs, and its heading names break the section lookup the integration server performs.

## Decision

The skill is capped at 174 lines and 16384 bytes, and its level-two section names and level-three recipe names are a machine contract recorded in a machine-readable file. The check fails on an unknown section, a missing section, an over-budget file and a recipe that the contract does not list.

## Consequences

Explanations move to the documentation tree and the skill keeps the operational statements plus links, which is the half an agent actually acts on. A section rename becomes a deliberate change that updates the contract and the integration server together.

## Alternatives considered

Letting the skill grow and truncating on read keeps the file simple but silently drops the end of a section. Restricting the skill to headings with no prose would pass the budget and stop being executable.
