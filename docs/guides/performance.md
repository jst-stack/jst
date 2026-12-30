---
title: Performance
audience: guide
---

# Performance

Performance work in JST is mostly about not doing expensive things during render and about keeping the payload inside its committed budget.

## Budgets are gate steps

The budgets task compares the built bundles against the committed ceilings. A budget that no longer holds fails the full gate, and the repair is either to reduce the payload or to record a budget decision with an owner, a reason and a review date.

## Keep work out of render

Aggregating a list or sorting an array in place during render repeats the work on every render and mutates a prop. The quality catalog forbids both; the repair is a memoized selector in the view model, which also makes the derived data testable.

## Heavy components

A component that renders an expensive subtree on every keystroke is a component that should receive narrower props. Splitting props is almost always cheaper than memoizing a component that received a whole object.

## Verify

```bash
npm run build
npm run lint:budgets
```

The budgets and artifact tasks run in the full gate, not the fast gate, because they need a production build. The [command reference](../reference/commands.md) states which set each task belongs to.
