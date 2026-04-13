---
name: observability-endpoint
description: Add metrics, logs, and Sentry to a NestJS endpoint
---

# When to Use

Use this skill when creating or updating backend endpoints that must be observability-complete.

# Steps

1. Add or update DTO + controller + service in NestJS.
2. Ensure service emits:
   - `scenario_runs_total` counter updates with `type` and `status`.
   - `scenario_run_duration_seconds` histogram observations.
3. Add structured JSON logging with `scenarioType`, `scenarioId`, `duration`, `error`.
4. For unhandled paths, capture exceptions in Sentry.
5. Verify `/metrics` contains the updated metric families.
