---
title: Proofs
audience: concept
---

# Proofs

A rule is a claim about code that has not been written yet. A proof is the fixture that shows the claim still holds after a refactor.

## One fixture per rule

Each rule has at least one fixture that violates it and one that satisfies it. The proof task runs the plugin over those fixtures and asserts which codes appear and which do not. A rule that stops reporting its fixture is broken even if the whole test suite is green, because the suite does not know what the rule was for.

## Why fixtures before rules

A rule written before its fixture has no defined edge. Writing the violating file first forces the question of what exactly is rejected, and the satisfying file forces the question of what stays legal, which is the half that gets forgotten.

## What the proof does not cover

A fixture cannot prove that a diagnostic is understandable. That is why every code carries five catalog statements and why the documentation check rejects a rule without them.

## Running the proof

```bash
npm run proof:architecture
```

The proof task is not a gate step because it validates the plugin, not the application. Run it when you change a rule or add one, and run it before releasing the plugin packages.
