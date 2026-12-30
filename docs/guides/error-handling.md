---
title: Error handling
audience: guide
---

# Error handling

Every layer has one job in a failure: detect it, translate it, or present it. Doing two of those in one layer is how an exception reaches a component.

## Detect at the adapter

An adapter knows what a transport failure looks like and turns it into a domain failure. A timeout, a rejected parse and a non-success status are three different failures, and the adapter is the only layer that can tell them apart.

## Translate in the service

The service decides whether a failure is recoverable, whether it should be retried, and whether it should become a partial result. The service returns an outcome, not an exception, so a caller cannot forget to handle it.

## Present in the view model

The view model turns an outcome into props: an error message, a retry action, an empty state. The component renders those props and knows nothing about status codes.

## Never swallow

An empty catch is a failure nobody can see. The quality catalog forbids an unexplained suppression for the same reason: a deviation must be a record with an owner, not a silent block.

## Verify

```bash
npm run lint
npm run test:unit
```

Write one unit test per failure kind at the layer that detects it. The [testing guide](testing.md) names the layer and the allowed substitution for each.
