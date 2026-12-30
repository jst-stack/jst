---
title: Choosing a violation response
audience: decision
---

# Choosing a violation response

A rule reports a violation and I believe the code is right. What do I do?

## Criteria

- If the rule is right and the code is wrong, repair the code.
- If the rule is right and the responsibility is in the wrong layer, move the boundary.
- If the rule is wrong for this product, change the policy through a decision record.
- If the need is genuinely temporary, record an exception with an owner, a reason and an expiry.
- Reducing the scope of the change is always available and is usually the cheapest.

## Recommendation

Repair the code or move the boundary. An exception record is the only supported deviation and it expires; an inline disable is never a response.

## Cost

An exception record is reviewed, carries an expiry and appears in the policy file, so it costs a review and a follow-up. A policy change costs a decision record and a compatibility note. A boundary move costs a refactor and possibly a test move.

## Consequence of choosing otherwise

An inline disable costs nothing today and everything later: the rule stops reporting for the whole file, the reason lives in no record, and the next reader cannot tell whether the deviation was reviewed. A policy change without a decision record makes the exception invisible to the next maintainer. A scope reduction that is never revisited leaves the feature half-built with no owner.

## Reversal

Delete the exception record when the expiry passes; the gate reports an expired record. Revert a policy change with a new decision record rather than by editing the old one. Move the boundary back in the same pull request that moved it, because the tests moved with it.

## Related

- [Architecture rule catalog](../reference/architecture-rules.md) for the rule identifiers.
- [Diagnostics](../reference/diagnostics.md) for the repair command of each code.
- [Decision records](../contributing/decision-records.md) for the record template.
