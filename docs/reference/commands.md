---
title: Commands
audience: reference
---

# Commands

Every task in the task manifest appears below with the moment to use it, whether it can change files, and whether the gate runs it. The table is generated from the manifest joined with the command notes, so a task without notes fails the documentation check.

## The tasks

<!-- docs:generated:command-table -->

| Command | When to use | Fast or full | Can change files | Runs in CI |
| --- | --- | --- | --- | --- |
| `npm run audit:development` | Check whether a development advisory needs an upgrade. | local only | no | no |
| `npm run audit:development:sync` | Record a reviewed development advisory decision. | local only | yes | no |
| `npm run audit:production` | Verify the production dependency tree before release. | local only | no | no |
| `npm run build` | Verify the production build before release or deployment. | full | yes | yes |
| `npm run check` | Verify the fast gate or the full gate depending on the flags. | local only | no | no |
| `npm run check:docs` | Verify that documentation regions, links and catalog coverage agree with their sources. | fast | no | yes |
| `npm run check:policy` | Verify that the effective policy matches the declared policy and that no consumer hardcodes a default. | fast | no | yes |
| `npm run check:projects` | Verify workspace manifests, dependencies and decision records. | fast | no | yes |
| `npm run check:release` | Verify the repository before tagging a release. | local only | no | no |
| `npm run check:workspaces` | Reproduce the workspace check outside the gate. | local only | no | no |
| `npm run create:package` | Add a package under a declared package root. | local only | yes | no |
| `npm run create:slice` | Create a new entity, feature, module or widget with its test. | local only | yes | no |
| `npm run dev` | Develop a feature locally and see changes immediately. | local only | no | no |
| `npm run docs:generate` | After changing a rule, a policy field, a task or any other source a page is generated from. | local only | yes | no |
| `npm run docs:projections` | After the rule catalog changes and the package checkouts are clean. | local only | yes | no |
| `npm run doctor` | Verify React guidelines after changing components. | fast | no | yes |
| `npm run doctor:staged` | Verify only the files staged for commit. | local only | no | no |
| `npm run jst:mcp` | Connect an agent client to the project. | local only | no | no |
| `npm run knip` | Verify that a change left no dead code behind. | fast | no | yes |
| `npm run lint` | Verify code style, quality rules and architecture boundaries after a change. | fast | no | yes |
| `npm run lint:architecture` | Verify layer direction, slice isolation and file roles. | local only | no | no |
| `npm run lint:artifact` | Verify the production artifact before release. | full | no | yes |
| `npm run lint:budgets` | Verify payload budgets after changing dependencies or routes. | full | no | yes |
| `npm run lint:fix` | Clear mechanical lint findings before rerunning the lint task. | local only | yes | no |
| `npm run lint:styles` | Verify stylesheet naming and module conventions. | local only | no | no |
| `npm run lint:styles:fix` | Clear mechanical stylesheet findings. | local only | yes | no |
| `npm run prepare` | Set up a fresh checkout so hooks run before commit. | local only | yes | no |
| `npm run proof:architecture` | Verify that the architecture rules still catch their fixture violations. | local only | no | no |
| `npm run release:prepare` | Prepare a compatibility release across the pinned packages. | local only | yes | no |
| `npm run release:verify` | Check the tag before publishing a release. | local only | no | no |
| `npm run setup` | Prepare a fresh checkout for local development. | local only | yes | no |
| `npm run start` | Check the built application locally before deployment. | local only | no | no |
| `npm run template:setup` | Initialise a fresh project from the template checkout. | local only | yes | no |
| `npm run test` | Iterate on a failing unit test locally. | local only | no | no |
| `npm run test:e2e` | Verify the end-to-end profiles before release. | release | no | yes |
| `npm run test:e2e:ui` | Debug a failing end-to-end scenario locally. | local only | no | no |
| `npm run test:unit` | Verify behaviour after a change. | fast | no | yes |
| `npm run typecheck` | Verify types after a change, or before opening a pull request. | local only | no | no |
| `npm run typegen` | Routes changed and types must be regenerated before type checking. | fast | no | yes |
| `npm run validate` | Run a broad local verification before opening a pull request. | local only | no | no |

<!-- /docs:generated:command-table -->

## Gate sets

The gate runs ordered steps in three sets. The fast set runs on every change; the default set adds the build, the budgets and the artifact checks; the release set adds the end-to-end suite. The gate accepts a flag per set, so a local run can reproduce any of them.

## Reading the table

A command that can change files is safe to run locally and is not run by the gate. A command the gate runs is read-only by construction, which is why the budgets and artifact tasks can fail a build without mutating the tree.

## Related

- [Start: walking skeleton](../start/walking-skeleton.md) for the recommended order of commands.
- [Configuration](configuration.md) for the fields the checks read.
