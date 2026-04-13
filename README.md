# Signal Lab

Signal Lab is an observability playground with a Next.js frontend and NestJS backend.  
It generates metrics, logs, and errors from scenario runs and exposes them via Prometheus, Grafana, Loki, and Sentry.

## Preconditions

- Docker + Docker Compose
- Node.js 20+ (only for local non-docker development)

## Run

```bash
docker compose up -d
```

## Verify

```bash
curl http://localhost:3001/api/health
```

Expected response:

```json
{ "status": "ok", "timestamp": "..." }
```

Then:

1. Open `http://localhost:3000`
2. Run `success` scenario and verify green status in history.
3. Run `system_error` scenario and verify error toast + red status in history.
4. Open `http://localhost:3001/metrics` and check `scenario_runs_total`.
5. Open `http://localhost:3100` and inspect `Signal Lab Dashboard`.
6. In Grafana Explore (Loki datasource), query `{app="signal-lab"}`.
7. In Sentry project, verify captured `system_error` exception (if DSN configured).

## Stop

```bash
docker compose down
```

## Stack Mapping

- Frontend: Next.js App Router, Tailwind CSS, shadcn-style UI primitives, React Hook Form, TanStack Query
- Backend: NestJS
- Data: PostgreSQL 16 + Prisma
- Observability: Prometheus + Grafana + Loki + Sentry
- Infra: Docker Compose

## AI Layer

### Rules (`.cursor/rules`)

- `stack-constraints.mdc`: mandatory stack and prohibited substitutions.
- `observability-conventions.mdc`: metric names, logging shape, Sentry rules.
- `prisma-patterns.mdc`: Prisma-only data access and migration discipline.
- `frontend-patterns.mdc`: RHF + TanStack Query + shadcn workflow.
- `error-handling.mdc`: backend and frontend error policies.

### Custom Skills (`.cursor/skills`)

- `observability-endpoint`: add endpoint-level metrics/logs/Sentry.
- `nest-endpoint-template`: scaffold new Nest endpoint consistently.
- `shadcn-form-pattern`: implement RHF + TanStack Query form flow.
- `signal-lab-orchestrator`: PRD execution with phased decomposition and resume.

### Commands (`.cursor/commands`)

- `/add-endpoint`
- `/check-obs`
- `/run-prd`

### Hooks (`.cursor/hooks`)

- schema-change migration reminder
- endpoint observability completeness check

### Marketplace skills

See `.cursor/marketplace-skills.md` for selected set and rationale.
