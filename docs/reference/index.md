---
title: Reference
audience: reference
---

# Reference

Reference pages state exact facts: identifiers, fields, commands and versions. Every table on these pages is generated from an artifact the toolchain reads, so a fact here is a fact the gate has verified.

## The pages

- [Architecture rules](architecture-rules.md): the rules from the architecture plugin, with prohibitions and repairs.
- [Quality rules](quality-rules.md): the rules from the quality plugin.
- [Diagnostics](diagnostics.md): every diagnostic code with its family and repair command.
- [Commands](commands.md): every task, what it changes, and whether the gate runs it.
- [Configuration](configuration.md): every policy field, its default and the modules that read it.
- [Generators](generators.md): the options the slice generator and the migration tool accept.
- [Compatibility](compatibility.md): the pinned versions of the runtime and the packages.
- [Glossary](../glossary.md): the definition of every term these pages use.
- [Skill](skill.md): the agent skill contract and the normative statements it must carry.
- [MCP tools](mcp-tools.md): the tools the integration server registers.
- [Command modes](cli-modes.md): what each mode runs and when to reach for it.
- [Example policy](example-policy.md): a complete reviewed policy file.
- [Glossary links](glossary-links.md): every term as one addressable link.

## How to look something up

Start from the identifier you saw in the failure output. A rule identifier begins with the package it belongs to; a diagnostic code begins with its family. Both are listed on the pages above with the command that proves a repair.
