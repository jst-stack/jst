---
title: Documentation
audience: contributing
---

# Documentation

The documentation lives in `docs/` of the template repository. Package repositories keep install instructions, release notes and their package API, and link here for everything else.

## Precedence

When two pages disagree, the stronger level wins. The order, from strongest to weakest:

1. **The executable contract**: the plugin rule registry, the published diagnostics export, the policy schema, the task manifest and the initializer help output. It defines what the gate enforces.
2. **The committed catalogs**: the rule catalog, the configuration field records, the command notes, the glossary terms and the layer map. They carry the prose the executable contract cannot express.
3. **The canonical pages** under `docs/`, including their generated regions. They explain the contract and never contradict it.
4. **The agent skill summary** and the generated pointer pages in package repositories, which restate a canonical entry and defer to it.
5. **Generated references**, which are committed and verified by regeneration and are never edited by hand.

The documentation language is English, matching the existing corpus, and every page is written in it regardless of the language a reader configures in a client.

## Where each kind of fact lives

| Fact | Source of truth |
| --- | --- |
| A rule identifier and its statements | `docs/reference/rules.catalog.json` |
| A diagnostic code | the published `./diagnostics` export, projected into the catalog |
| A policy field | the policy schema plus `configuration.fields.json` and `configuration.consumers.json` |
| A task and its gate membership | `package.json` plus `commands.notes.json` |
| Generator options | the initializer help output |
| A glossary term | `docs/glossary.terms.json` |
| A layer's test type | `docs/guides/testing.layer-map.json` |
| An ecosystem repository | `docs/reference/ecosystem.catalog.json` |
| A moved page | `docs/_redirects.json` |

## Generated regions

A page that repeats a derived fact carries a marked region instead of a hand-written table:

```markdown
<!-- docs:generated:command-table -->
<!-- /docs:generated:command-table -->
```

The content between the markers is produced by `npm run docs:generate`. Never edit it by hand: the documentation check regenerates every region and reports the first differing line.

## Adding a rule or a field

Add the catalog record, run `npm run docs:generate`, and let the generated index carry the new row. A rule without its five statements, a field without a consumer and a command without a note are each a finding.

## Moving a page

Move the page, leave a redirect stub at the old path, and add one record to `docs/_redirects.json` naming `from`, `to` and `removeAfter`. The check verifies the stub, the record and the target agree, and that the stub is removed after the named release.

## The section map

| Section | Holds |
| --- | --- |
| `start` | installation, the first project, the first feature, project health, why JST |
| `concepts` | the model behind the rules |
| `decisions` | decision guides and decision records |
| `guides` | testing, styling, forms, data fetching, errors, performance, accessibility, CI, end-to-end |
| `reference` | rules, diagnostics, commands, configuration, generators, compatibility, MCP tools |
| `operations` | deployment, docker, security, observability, advisories, releases, troubleshooting, migrations |
| `contributing` | development, documentation, adding a rule, adding a fixture, review, decision records, releasing packages |
| `ai` | the agent handbook and the skill contract |
| `updates` | dated release notes and migration announcements |

The five top-level pages outside the sections are `index.md`, `glossary.md`, `why-jst.md`, `roadmap.md` and `sponsorship.md`; a page anywhere else is a `structure` finding.

## What the check enforces

`npm run check:docs` fails when a page lives outside the eight sections, when a required heading or front-matter key is missing, when a link or an anchor does not resolve, when a region drifts from its source, when a catalog entry has no documentation and when a documented entry has no counterpart in the executable contract. There is no baseline and no warning mode.

## Redirect removal schedule

Every stub created by the section restructure names `removeAfter: 0.5.0`, so all thirteen are removed in the 0.5.0 release, in one change that deletes the stub page, deletes its record from `docs/_redirects.json`, and names the removed paths in the release notes. A stub whose `removeAfter` release has shipped is a `redirects` finding, so the removal cannot be deferred silently.

| Former path | New path |
| --- | --- |
| `architecture.md` | `concepts/architecture.md` |
| `architecture-proof.md` | `concepts/enforcement-model.md` |
| `architecture-evolution.md` | `concepts/architecture-evolution.md` |
| `architecture-recipes.md` | `guides/recipes.md` |
| `compatibility.md` | `reference/compatibility.md` |
| `deployment.md` | `operations/deployment.md` |
| `getting-started.md` | `start/walking-skeleton.md` |
| `migrations.md` | `operations/migrations.md` |
| `project-health.md` | `start/project-health.md` |
| `reference.md` | `reference/index.md` |
| `releasing.md` | `operations/releases.md` |
| `troubleshooting.md` | `operations/troubleshooting.md` |
| `versions.md` | `reference/compatibility.md` |

## Release obligation

A breaking documentation change requires a minor release, a redirect stub at the old path and one record in `docs/_redirects.json` naming the removal release. The release notes name the moved page and its new location, and the stub is removed only in the release its `removeAfter` field names. Package repositories take the same change: a rule page that moves in the catalog is regenerated as a pointer rather than edited by hand.
