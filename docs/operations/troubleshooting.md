---
title: Troubleshooting
audience: operations
---

# Troubleshooting

## Audience

A developer or operator whose gate, workspace, dependency or end-to-end run has failed.

## Prerequisites

The failing command and its report.

## Procedure

Read the report before re-running anything: the gate prints one entry per step with the step name, the script and the status.

| Failure class | First diagnostic command | Safe repair |
| --- | --- | --- |
| Gate step failed | `npm run check` | run only the failing step, read the diagnostic, repair, then re-run the gate |
| Architecture or policy | `npm run lint` | move the responsibility to the reported boundary or record an exception |
| Workspace graph | `npm run check:workspaces` | fix the dependency declaration rather than the import |
| Dependency lockfile | `npm ci` | regenerate with `npm install` on the supported npm major; never hand-edit the lockfile |
| End-to-end flake | `npm run test:e2e` | re-run the failing scenario once with the trace, then fix the wait condition |
| Documentation drift | `npm run check:docs` | run `npm run docs:generate` and commit the result |

Never silence a finding with an inline disable: record a reviewed deviation in the exception file, or move the responsibility.

## Verification

The first diagnostic command that failed now passes, and the gate it belongs to is green.
