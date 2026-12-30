---
title: Advisories
audience: operations
---

# Advisories

## Audience

A maintainer who receives a security advisory for a published package or a template dependency.

## Prerequisites

Access to the repository security tab and to the release process.

## Procedure

The intake path is the repository security advisory form. An advisory is triaged by the maintainer on duty within the response window the repository publishes.

Triage decides the affected published versions, the fix version, and whether a coordinated disclosure date is needed. When an upgrade is scheduled rather than shipped immediately, the record kept is a decision record naming the advisory, the affected range, the planned fix version and the reason for the delay.

The synchronization cadence is: advisories are reviewed with every release, and a release never ships with an untriaged advisory against a production dependency.

## Verification

The advisory has a fix version, a release note entry and, when the fix was scheduled, a linked decision record.
