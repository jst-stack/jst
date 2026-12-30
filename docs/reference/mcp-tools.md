---
title: MCP tools
audience: reference
---

# MCP tools

The project-local integration server exposes five tools. The table below is generated from a committed snapshot, and the check fails when the snapshot and the server registry disagree or when this page stops carrying the region.

## The tools

<!-- docs:generated:agent-tools -->

| Tool | Purpose | Required inputs |
| --- | --- | --- |
| `jst_check` | Run a project gate and return the exit status with a bounded diagnostic summary. | projectRoot, gate |
| `jst_get_recipe` | Return one recipe section from the project skill. | projectRoot, recipe |
| `jst_get_section` | Return the complete text of one architecture section when a summary was truncated. | projectRoot, section |
| `jst_scaffold_slice` | Validate slice options and run the project-local generator, or preview the plan with dryRun. | projectRoot, kind, name, options, dryRun |
| `jst_start_task` | Return the project contract, the declared stack and the relevant architecture sections before implementation starts. | projectRoot, brief |

<!-- /docs:generated:agent-tools -->

## What each tool touches

`jst_start_task`, `jst_get_recipe`, `jst_get_section` and `jst_check` read the project and change nothing. `jst_scaffold_slice` runs the project-local generator and therefore writes files, unless `dryRun` is set.

The section names accepted by `jst_get_section` are the `##` headings of the architecture skill; the recipe names accepted by `jst_get_recipe` are its `###` headings. Both sets are recorded in the snapshot and in [the skill contract](skill.md).

## Related

- [Agent setup](../ai/setup.md) for connecting a client.
- [Agent workflow](../ai/agent-workflow.md) for the loop the tools serve.
- [Skill contract](../ai/skill-contract.md) for the heading contract.
