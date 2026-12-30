---
title: Deployment
audience: operations
---

# Deployment

## Audience

An operator deploying a built JST application to a Node host or a container platform.

## Prerequisites

A passing `npm run check` and `npm run build` in the repository you are deploying.

## Procedure

Build once and serve the framework-owned server:

```bash
npm run build
npm start
```

JST uses `react-router-serve` and does not carry an Express wrapper or duplicate React Router SSR behavior. Any platform that can run the Node 24 production command or the provided container is suitable.

Environment variables are supplied by the platform, never baked into the image. Configure secrets outside the build: the image contains the artifact, not the configuration.

Roll back by redeploying the previous immutable artifact. Because the build is a pure function of the lockfile and the source tag, a rollback never needs a rebuild.

## Verification

`npm start` answers the public root route. Confirm the health endpoint the platform uses and that the running process is not the build user.
