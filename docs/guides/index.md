---
title: Guides
audience: guide
---

# Guides

A guide starts from a task you already have and ends with the command that proves it is done. Read the concept page behind it only when the guide leaves you with a question.

## The guides

- [Testing](testing.md): which layer each test belongs to and what it may substitute.
- [Styling](styling.md): stylesheet ownership, naming and the styles check.
- [Forms](forms.md): validation, submission and where the failure surfaces.
- [Data fetching](data-fetching.md): from a gateway to a rendered list.
- [Error handling](error-handling.md): which layer turns which failure into what.
- [Performance](performance.md): budgets, rendered work and the decisions they force.
- [Accessibility](accessibility.md): the quality rules that keep interfaces usable.
- [End-to-end](e2e.md): the smoke, authenticated and live flavours and the flake policy.
- [Fixtures](fixtures.md): what belongs in one and which layer owns it.
- [Skip policy](skip-policy.md): what a skipped test must state before the run passes.
- [CI matrix](ci-matrix.md): the jobs, the gates they run and the required checks.
- [Recipes](recipes.md): the ownership recipes for recurring product shapes.

## How a guide is written

Every guide names the files it touches, the command that verifies the result, and the diagnostic code you will see when you get it wrong. If a guide cannot name a verifying command, it belongs in [Concepts](../concepts/index.md) instead.
