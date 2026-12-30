---
title: Skill contract
audience: reference
---

# Skill contract

The agent skill is the text a coding agent reads before it starts a task. Its budget, its section names and the normative statements it must carry are a contract, recorded in machine-readable files and checked by the documentation check.

## The contract

- **Size.** At most 174 lines and 16384 bytes. The skill is an executable summary, not an architecture document.
- **Sections.** The level-two section names are a machine contract, because the integration server looks a section up by name.
- **Recipes.** The level-three recipe names are the same kind of contract, because a recipe is fetched by name.
- **Statements.** Every tracked normative statement must appear in the skill, and each one names the page that explains it.

## The files

- [Skill contract](skill-contract.json) records the budget, the sections and the recipes.
- [Skill rules manifest](skill-rules.manifest.json) records the normative statements and the pages behind them.

## Why a budget

An unbounded skill consumes the context the task needs. The remedy is not to truncate on read, which silently drops the end of a section, but to move explanation into the documentation tree and keep the operational half in the skill.

## Related

- [Decisions: skill budget](../decisions/skill-budget.md) for the reasoning.
- [Agent integration](../ai/index.md) for the tools that read the skill.
