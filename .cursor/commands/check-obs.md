/check-obs

Review current backend and infra for observability completeness:
- required metrics exist and are updated
- scenario logs are structured and queryable in Loki
- Sentry captures unhandled system errors
- Grafana dashboard panels match available metrics

Return findings grouped by severity and missing actions.
