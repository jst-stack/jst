---
title: Agent workflow
audience: ai
---

# Agent workflow

## The loop

1. **Start the task.** Call `jst_start_task` with the project root and the task brief. It returns the project contract, the declared stack and the relevant architecture sections.
2. **Read the section for the active step.** Call `jst_get_section` when a summary was truncated, and `jst_get_recipe` for the recipe the task matches.
3. **Scaffold only a new boundary.** Call `jst_scaffold_slice` when the task introduces an entity, feature, module or widget. Use `dryRun` first when the options are uncertain. Never create a slice by hand.
4. **Implement inside the generated files.** Keep the model pure, the effect in the adapter and the view props-driven.
5. **Check.** Call `jst_check` with the gate that matches the change: the fast gate for a source change, the release gate at delivery.
6. **Repair.** Read the reported diagnostic code, look it up in the [diagnostics reference](../reference/diagnostics.md), and repair the reported boundary.
7. **Close.** Deliver with the gate that the task expects, once.

## The gate each step expects

| Step | Gate |
| --- | --- |
| Scaffold a slice | none; the generator validates its own options |
| Change product code | the fast gate |
| Change a rule, a policy field or a page | the fast gate, which includes the documentation check |
| Delivery | the release gate |

## What the loop does not do

It does not repeat a passing gate, does not inspect linter or framework package internals, and does not replace a generated dependency version. The skill's own `## Efficient agent loop` section is the imperative form of this page.
