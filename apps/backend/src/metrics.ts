import { Counter, Histogram, Registry, collectDefaultMetrics } from "prom-client";

export const metricsRegistry = new Registry();
collectDefaultMetrics({ register: metricsRegistry });

export const scenarioRunsTotal = new Counter({
  name: "scenario_runs_total",
  help: "Total scenario runs by type and status",
  labelNames: ["type", "status"],
  registers: [metricsRegistry]
});

export const scenarioRunDurationSeconds = new Histogram({
  name: "scenario_run_duration_seconds",
  help: "Scenario run duration in seconds",
  labelNames: ["type"],
  buckets: [0.1, 0.5, 1, 2, 3, 5, 10],
  registers: [metricsRegistry]
});

export const httpRequestsTotal = new Counter({
  name: "http_requests_total",
  help: "HTTP requests total",
  labelNames: ["method", "path", "status_code"],
  registers: [metricsRegistry]
});
