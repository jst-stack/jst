---
title: Migrate an existing project
audience: start
---

# Migrate an existing project

Adopting JST in a running application is a sequence of small, verifiable moves. Turning on every rule at once produces a wall of diagnostics that nobody repairs.

## Order of adoption

1. **Add the policy and the gate, with the rules off.** Nothing fails; the gate proves the plumbing works.
2. **Turn on the file-role rule.** It only renames and moves files, so the diff is mechanical.
3. **Turn on the import-direction rule, one layer at a time.** Start with the view layer, which usually has the fewest violations.
4. **Turn on the transport-boundary rule.** This is the change that introduces parsers and mappers, so it takes the longest.
5. **Turn on the quality rules.** They are independent of the layer work.

## Use the migration tool

```bash
npx jst migrate --from 0.3.0 --to 0.4.0 --dry-run
```

The dry run lists every file the migration would touch. Run it without `--dry-run` once the list matches what you expect.

## Record what you defer

Rules you turn on later are recorded as deferred decisions, not silent omissions. A deferred rule with an owner and a date is a plan; an unmentioned rule is a surprise during review.

Read [Operations: migrations](../operations/migrations.md) for version-specific notes, and [Decisions](../decisions/index.md) for why the order above is the supported one.
