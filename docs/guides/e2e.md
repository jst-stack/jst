---
title: End-to-end tests
audience: guide
---

# End-to-end tests

An end-to-end test proves that a workflow survives a real browser, a real server render and a real hydration pass. It is the most expensive test you own, so it covers the transitions a unit test cannot reach and nothing else.

## The three flavours

| Flavour | Precondition | What it proves |
| --- | --- | --- |
| smoke | a built application and a browser | SSR output, hydration, accessibility, responsive layout and motion |
| authenticated | a seeded identity and a signed-in storage state | a workflow behind a session, including the expired and refreshed session |
| live | credentials for a third-party service | the adapter contract against the real service, never the product logic |

## When an end-to-end test is required

A workflow needs one when the failure it guards lives at a boundary the unit suite substitutes: a route loader, a server render, a redirect, a form submission that survives a reload, or a browser capability the test runner does not implement.

A workflow does not need one because the component is large, because the endpoint is new, or because the page exists.

## How the smoke suite is structured

Smoke specs live under `e2e/smoke` and are grouped by product area. Each spec asserts one observable behaviour with a role-based locator. The suite is the smallest set that must pass on every browser in the matrix; the [CI matrix](ci-matrix.md) names those browsers.

## Missing credentials and missing fixtures

A missing credential or a missing fixture is reported, never silently skipped. The run names the missing input and the environment variable or fixture file it expected. The thresholds that decide whether a suite passed come from the policy fields `e2e.minExecutedSmoke` and `e2e.maxSkipRatio`; the [skip policy](skip-policy.md) restates them.

## The flake policy

A test that fails intermittently is a defect in the test or in the product. It is not retried until it passes and it is not marked flaky in the report. A flaky test is fixed or deleted in the same change that discovers it; a retry hides the race the test exists to catch.

## Related

- [Testing](testing.md): which layer each test belongs to.
- [Skip policy](skip-policy.md): what a skipped test must state.
- [Fixtures](fixtures.md): what belongs in a fixture and where it lives.

