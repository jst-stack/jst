---
title: Skill contract
audience: ai
---

# Skill contract

The architecture skill at `skills/frontend-architecture/SKILL.md` is both instructions for an agent and a lookup table for the integration server, which selects sections by exact heading name. Both are contracts.

## The budget

| Measure | Limit |
| --- | --- |
| Lines | 174 |
| Bytes | 16384 |

Exceeding either limit is a finding. A recorded decision that raises the limit names the owner, the reason, the new limit and the review date, and appears in the release notes.

## The heading contract

The machine-readable form is `docs/reference/skill-contract.json`, which carries the skill path, the required section names, the recipe names, the line and byte limits and the manifest path. The check fails when that file disagrees with the parsed skill, so neither side can drift from this page.

The required `##` sections, in the order the skill declares them, are: Efficient agent loop, Model first, SOLID check, Ownership, DI boundary, Pattern choice, Preserve the kernel, Styling, Delivery check, Quality budget and Recipes. The `## Recipes` section contains the `###` recipes: http-entity, mock-http-ssr, persistence-entity, stateful-feature, route-composition and optimistic-mutation.

Removing or renaming a heading requires a change in the integration server in the same release, because section selection resolves by name.

## Normative statements

`docs/reference/skill-rules.manifest.json` maps each required section to the canonical anchors that state its rules. The check fails when a section has no entry, when an anchor does not resolve to an existing heading, or when the skill no longer carries a tracked statement.

## The change procedure

1. Edit the skill and the canonical page together.
2. Update `docs/reference/skill-rules.manifest.json` when a normative statement is added or reworded.
3. Regenerate `docs/reference/skill-contract.json` from the skill reader.
4. Run `npm run check:docs`; the skill check reports a missing section, a broken anchor, a statement that no longer appears and a size overrun.
5. Review the change with the [review checklist](../contributing/review-checklist.md).

## The review date

The contract is reviewed with every minor release of the template. A review confirms the section names still match the integration server, the budget still holds and every canonical link still resolves.
