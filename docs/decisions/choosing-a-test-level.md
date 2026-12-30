---
title: Choosing a test level
audience: decision
---

# Choosing a test level

Which test level does this change need?

## Criteria

- A model, mapper, parser, repository adapter, service or view model change needs a unit test at that layer.
- A component change needs a component test that supplies props.
- A route change needs an end-to-end scenario when the user-visible outcome changes.
- A change that only rewires composition needs the test of the layer whose behaviour changed.

## Recommendation

Test at the layer you changed and let each layer's own boundary be the substitute boundary. The [layer table](../guides/testing.md) names the test type, what it asserts and what it may substitute for every layer.

## Cost

A unit test is cheap and fast; a component test is slower; an end-to-end test costs a browser run in the release gate. An end-to-end test written for a change a unit test could prove adds minutes to every release and reports the failure with less precision.

## Consequence of choosing otherwise

A component test that reads a store proves nothing about the component, because the component was supposed to receive props. An end-to-end test that replaces a unit test hides the failing layer behind a browser trace. A test at the wrong layer fails for the wrong reason and is then skipped, which is how a skip becomes permanent.

## Reversal

Move a test to its correct layer in the same change that moves the code. Delete a duplicate test at a coarser level rather than keeping both; the coarser test then proves the composition instead of repeating the unit assertion.

## Related

- [Testing guide](../guides/testing.md) for the layer table.
- [Testing philosophy](../concepts/testing-philosophy.md) for why the layers differ.
- [Skip policy](../guides/skip-policy.md) for what a skipped test requires.
