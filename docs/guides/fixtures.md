---
title: Fixtures
audience: guide
---

# Fixtures

A fixture is the smallest input that makes one rule or one layer observable. It is committed source, it is reviewed like source, and it exists before the rule it supports.

## What belongs in a fixture

A fixture carries the input a check reads and nothing else: a policy fragment, a slice directory with the one file the rule inspects, a documentation page with the one defect the check reports, or a transport payload the mapper must convert. It never carries a second scenario, a shared helper with branching, or an assertion.

## Where fixtures live

| Subject | Location |
| --- | --- |
| documentation checks | `scripts/docs/__fixtures__/` |
| architecture and quality rules | the plugin package `src/__tests__/` |
| layer mapping and layer checks | `scripts/docs/__fixtures__/` |
| end-to-end flows | `e2e/fixtures/` |

## A fixture comes first

Write the fixture, then the rule or the check that must report it. A check without a fixture proves nothing, and a fixture added after the rule is a test written to match the implementation rather than the decision.

The fixture names the finding it must produce, so a check that silently stops reporting is visible as a failing test rather than as a quieter report. [Adding a fixture](../contributing/adding-a-fixture.md) is the contributor procedure.

## Related

- [Testing](testing.md): where the layer's own tests live.
- [Adding a fixture](../contributing/adding-a-fixture.md): the contribution checklist.
- [End-to-end tests](e2e.md): the fixtures the browser suite reads.

