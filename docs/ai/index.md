---
title: Agent integration
audience: ai
---

# Agent integration

An agent working in a JST repository reads the architecture skill, asks the project-local integration server for the contract of the current task, scaffolds only the boundary it introduces, and runs the gate before delivering. These pages document that loop.

## The pages

- [Setup](setup.md): connect the integration server to a client.
- [Agent workflow](agent-workflow.md): start task, read the section, scaffold, check, repair, close.
- [Task composition](task-composition.md): wrapped task composition, operation identity and optimistic rollback correlation.
- [Failure recovery](failure-recovery.md): the failure classes and the first diagnostic command for each.
- [Skill contract](skill-contract.md): the heading contract, the budget and the change procedure.

## The tools

The integration server registers five tools: `jst_start_task`, `jst_scaffold_slice`, `jst_get_recipe`, `jst_get_section` and `jst_check`. The [MCP tool reference](../reference/mcp-tools.md) lists each tool's inputs and the table is generated from a checked snapshot, so a tool the server registers and the documentation omits is a finding.

## The rule the agent must not break

An agent may scaffold a new boundary, repair a reported diagnostic and move a responsibility to the layer the rule reports. It may not silence a diagnostic inline, raise a budget, or introduce architecture the policy does not declare. [The AI agents guide](../guides/ai-agents.md) states this in review terms.
