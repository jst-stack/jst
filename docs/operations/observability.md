---
title: Observability
audience: operations
---

# Observability

## Audience

An operator who needs to see what a deployed build is doing.

## Prerequisites

A deployment that can emit logs and, when the product needs it, spans and metrics.

## Procedure

Logging, tracing, rate limiting and health aggregation belong at the deployment boundary, because they depend on the platform. The application emits structured events and lets the platform collect them.

The source-map policy is: source maps are produced by the build and uploaded to the error tracker, never served from the public artifact. A build that serves its own source maps is a finding in review, because it exposes the original sources to every visitor.

Rate limiting belongs to the edge. A limit enforced only in the application is bypassed by the first request that skips the application.

## Verification

The deployed build emits structured logs, the error tracker resolves a stack trace to a source line, and no source map is publicly reachable.
