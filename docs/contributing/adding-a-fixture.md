---
title: Adding a fixture
audience: contributing
---

# Adding a fixture

A fixture is the executable definition of a rule's edge. Add it before the rule it supports.

## Where a fixture lives

| Fixture kind | Location |
| --- | --- |
| A slice that violates an architecture rule | the plugin's fixture corpus |
| A component that violates a quality rule | the plugin's fixture corpus |
| A documentation tree that reproduces a divergence class | `scripts/docs/__fixtures__/` |
| A payload used by a mapper or parser test | beside the test that reads it |
| An end-to-end scenario | `e2e/` |

## What belongs in a fixture

A fixture contains only what the assertion needs: the smallest file set that triggers the rule and the smallest file set that satisfies it. A fixture that imports a real dependency is a test that depends on the network, and it will fail for the wrong reason.

## The rule

A fixture is added before the rule it supports. If the rule exists without a fixture, the next refactor can change its behaviour silently; if the fixture exists without the rule, the failing test is the specification.

## Documentation fixtures

A documentation fixture is a small tree that reproduces one divergence class, such as an orphan rule entry, a stale command note or a drifted region. The documentation tests build the tree from a literal object, run the check against it, and assert the finding subject and the repair text.
