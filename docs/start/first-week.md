---
title: Spend the first week
audience: start
---

# Spend the first week

The first week decides whether the structure feels like help or overhead. The difference is almost always the same two mistakes: choosing the wrong slice kind, and letting one slice absorb two responsibilities.

## Choose the slice kind deliberately

- **Entity** owns a domain concept with a transport shape: it gets a parser, a mapper and usually a repository.
- **Feature** owns a user capability built on entities: it gets a view model and components, and no transport shapes of its own.
- **Module** owns cross-feature machinery with no UI of its own.
- **Widget** owns a reusable piece of interface that takes props and owns nothing else.

If you cannot decide between entity and feature, the transport shape is the tiebreaker: transport belongs to entities only.

## Recognise a slice that is too large

Three signals appear together when a slice should be split: the service has more than one reason to change, the view model exports actions for two unrelated screens, and the test file needs fixtures from two domains. When you see all three, split rather than add a fourth file.

## Keep the exceptions honest

You will want a rule exception in the first week. Write it as a scoped record in the exception file with an owner and an expiry, then let the exception expire. An inline disable passes the same gate and teaches the next person nothing.

## What to read next

- [Concepts](../concepts/index.md) for the reasoning behind the layers.
- [Guides](../guides/index.md) for styling, forms and data fetching.
- [Reference: architecture rules](../reference/architecture-rules.md) for the exact prohibition each rule enforces.
