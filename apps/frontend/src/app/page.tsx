"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { fetchRuns, runScenario } from "@/lib/api";

const formSchema = z.object({
  type: z.enum(["success", "validation_error", "system_error", "slow_request", "teapot"]),
  name: z.string().trim().max(64).optional()
});

type FormValues = z.infer<typeof formSchema>;

function statusBadge(status: string) {
  if (status.includes("error")) return "bg-red-100 text-red-700 border-red-200";
  if (status.includes("slow")) return "bg-yellow-100 text-yellow-700 border-yellow-200";
  return "bg-green-100 text-green-700 border-green-200";
}

export default function HomePage() {
  const queryClient = useQueryClient();
  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: { type: "success", name: "" }
  });

  const historyQuery = useQuery({
    queryKey: ["scenario-history"],
    queryFn: fetchRuns,
    refetchInterval: 10_000
  });

  const runMutation = useMutation({
    mutationFn: runScenario,
    onSuccess: (data) => {
      toast.success(`Scenario finished: ${data.status}`);
      void queryClient.invalidateQueries({ queryKey: ["scenario-history"] });
      form.reset({ ...form.getValues(), name: "" });
    },
    onError: (error) => {
      toast.error(error.message);
    }
  });

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-6xl flex-col gap-6 p-6">
      <h1 className="text-3xl font-bold">Signal Lab</h1>

      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Run Scenario</CardTitle>
          </CardHeader>
          <CardContent>
            <form
              className="space-y-3"
              onSubmit={form.handleSubmit((values) => runMutation.mutate(values))}
            >
              <select
                className="h-10 w-full rounded-md border border-border bg-background px-3 text-sm"
                {...form.register("type")}
              >
                <option value="success">success</option>
                <option value="validation_error">validation_error</option>
                <option value="system_error">system_error</option>
                <option value="slow_request">slow_request</option>
                <option value="teapot">teapot</option>
              </select>
              <Input placeholder="Optional run name" {...form.register("name")} />
              <Button type="submit" disabled={runMutation.isPending}>
                {runMutation.isPending ? "Running..." : "Run Scenario"}
              </Button>
            </form>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Observability Links</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 text-sm">
            <p>
              Grafana Dashboard:{" "}
              <a className="text-blue-600 underline" href="http://localhost:3100" target="_blank" rel="noreferrer">
                http://localhost:3100
              </a>
            </p>
            <p>Loki query: {'{app="signal-lab"}'}</p>
            <p>Sentry: check project dashboard</p>
            <p>
              Metrics:{" "}
              <a
                className="text-blue-600 underline"
                href="http://localhost:3001/metrics"
                target="_blank"
                rel="noreferrer"
              >
                http://localhost:3001/metrics
              </a>
            </p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Run History</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            {(historyQuery.data ?? []).slice(0, 20).map((item) => (
              <div key={item.id} className="flex items-center justify-between rounded-md border border-border p-3">
                <div className="space-y-1">
                  <div className="font-medium">{item.type}</div>
                  <div className="text-xs text-muted-foreground">{new Date(item.createdAt).toLocaleString()}</div>
                </div>
                <div className="flex items-center gap-3">
                  <div className="text-sm text-muted-foreground">{item.duration ?? 0} ms</div>
                  <Badge className={statusBadge(item.status)}>{item.status}</Badge>
                </div>
              </div>
            ))}
            {historyQuery.isLoading ? <p className="text-sm">Loading...</p> : null}
          </div>
        </CardContent>
      </Card>
    </main>
  );
}
