export type ScenarioType =
  | "success"
  | "validation_error"
  | "system_error"
  | "slow_request"
  | "teapot";

export interface ScenarioRun {
  id: string;
  type: ScenarioType;
  status: string;
  duration?: number | null;
  error?: string | null;
  createdAt: string;
}

const apiBase = process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:3001";

export async function runScenario(payload: { type: ScenarioType; name?: string }) {
  const response = await fetch(`${apiBase}/api/scenarios/run`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload)
  });
  const body = await response.json();
  if (!response.ok) {
    throw new Error(body.message ?? "Scenario run failed");
  }
  return body as ScenarioRun & { signal?: number };
}

export async function fetchRuns() {
  const response = await fetch(`${apiBase}/api/scenarios`, {
    cache: "no-store"
  });
  if (!response.ok) {
    throw new Error("Failed to fetch run history");
  }
  return (await response.json()) as ScenarioRun[];
}
