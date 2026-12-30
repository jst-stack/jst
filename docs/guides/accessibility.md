---
title: Accessibility
audience: guide
---

# Accessibility

Accessibility is enforced where it is verifiable. A custom dialog that traps focus has four properties a reviewer cannot check by reading a diff, so the quality catalog requires a primitive that already provides them.

## Dialogs

Use the native dialog element or a documented primitive. The rule requires an accessible name, close on escape, focus restore and the native element. A hand-rolled overlay usually satisfies one of the four.

## Markup

Raw HTML injection is forbidden because it bypasses everything the renderer knows about escaping. When markup must be dynamic, parse and sanitise it first; the repair in the catalog names the parser.

## Naming interactive elements

An element with a click handler and no accessible name is unreachable by keyboard and unnamed to a screen reader. The quality rules report the structural half; the review checks the copy.

## Verify

```bash
npm run lint
npm run doctor
```

The doctor runs at blocking warning severity, so an accessibility guideline at warning level fails the fast gate. Its findings are catalogued under the third-party family in the [architecture rule catalog](../reference/architecture-rules.md).
