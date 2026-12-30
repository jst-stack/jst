---
title: Decisions
audience: decision
---

# Decisions

This section answers the design questions the rules do not answer by themselves, and records the decisions the documentation system itself made.

## Decision guides

Each guide states the criteria, a recommendation, the cost, the consequence of choosing otherwise and how to reverse the choice.

| Guide | Question | One-line recommendation |
| --- | --- | --- |
| [Choosing a construct](choosing-a-construct.md) | Component, feature, entity, module, package or microfrontend? | Start with the smallest construct that owns the decision. |
| [Choosing a dependency style](choosing-dependency-style.md) | Injection or direct import? | Import pure code directly, inject every effect. |
| [Choosing an architecture layout](choosing-an-architecture.md) | Layered slices or feature-first? | Keep the declared layered slice layout. |
| [Choosing a violation response](choosing-a-violation-response.md) | The rule reports and I disagree? | Repair the code or move the boundary; an exception record is the only deviation. |
| [Choosing a test level](choosing-a-test-level.md) | Unit, component, integration or end-to-end? | Test at the layer you changed. |
| [Choosing package composition](choosing-package-composition.md) | Architecture plugin, quality rules, or both? | Install the compatibility bundle. |

## Decision records

A record explains a choice that a reader would otherwise second-guess.

- [Canonical catalog](canonical-catalog.md): why rule entries live in one catalog rather than in each package.
- [Generated regions](generated-regions.md): why generated tables are committed instead of built on demand.
- [Redirects](redirects.md): why moved pages keep a stub for one release.
- [Projections](projections.md): why package rule pages are generated pointers.
- [Skill budget](skill-budget.md): why the agent skill is capped and sectioned.
- [Data boundary](data-boundary.md): why the schema import is a policy field and not a convention.
- [Fast gate](fast-gate.md): why documentation drift fails the fast gate without a baseline.

## How to write a record

Use the four headings below in this order, exactly: Context, Decision, Consequences, Alternatives considered. The structure check enforces the order, because a record without alternatives is an announcement rather than a decision. A decision guide uses its own four headings: Criteria, Recommendation, Cost, Consequence of choosing otherwise, Reversal.

## When a record changes

A decision is not edited when circumstances change; it is superseded by a new record that links to the old one. Readers trust the section because a record states what was true when it was written.
