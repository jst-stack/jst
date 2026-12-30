---
title: Agent setup
audience: ai
---

# Agent setup

The integration server runs as a stdio process inside the project. The initializer wires it, so most projects need no manual configuration.

## Connect the server

The initializer provides the setup:

```bash
npx create-jst mcp setup
```

The command detects the project root, writes the client configuration for the supported assistant and prints the snippet for a generic client. Pass `--dry-run` to see the resolved plan without writing files.

For a generic MCP client, configure a stdio server whose command is `npm run jst:mcp` and whose working directory is the project root.

## Project root detection

Every tool takes `projectRoot`. The server resolves it to the directory that contains `package.json` and the policy file; a root that does not carry both is rejected rather than guessed.

## Bounded output

Tool responses are bounded: a summary is returned with the section name, and the full text is fetched with `jst_get_section`. A gate run returns the exit status plus a bounded diagnostic summary, not the whole log. The bounds keep an agent's context small enough to reason about, and they are the reason the workflow has a "read the section" step instead of one large response.

## Troubleshooting

- The client shows no server: confirm the command is `npm run jst:mcp` and the working directory is the project root.
- A tool answers "project root not found": run the setup command from inside the project.
- A section is missing: the heading contract changed; compare `docs/reference/skill-contract.json` with the skill file.
