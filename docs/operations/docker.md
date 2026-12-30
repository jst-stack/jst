---
title: Docker
audience: operations
---

# Docker

## Audience

An operator building and running the included container image.

## Prerequisites

Docker with the repository checked out at the release tag.

## Procedure

The included multi-stage Dockerfile installs from the lockfile, builds once, runs as a non-root user, exposes port 3000 and checks the public root route:

```bash
docker build -t jst-app .
docker run --rm -p 3000:3000 --env-file .env.production jst-app
```

The minimal container contract is: the build stage installs from the lockfile and runs the build; the runtime stage copies the artifact and the production dependencies only; the process runs as a non-root user; the image declares port 3000; and the health check requests the public root route.

## Verification

`docker run` serves the application on port 3000 and the container health check reports healthy.
