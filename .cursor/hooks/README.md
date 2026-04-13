# Hooks

1. `schema-change-migration-reminder`
   - Trigger: after changes to `prisma/schema.prisma`
   - Problem solved: schema changed but migration/client update forgotten.

2. `endpoint-observability-check`
   - Trigger: after changes to backend controller/service files.
   - Problem solved: endpoint added without metrics/logging/Sentry wiring.
