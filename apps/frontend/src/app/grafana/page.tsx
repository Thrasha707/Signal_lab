import Link from "next/link";

export default function GrafanaPage() {
  return (
    <main className="mx-auto flex min-h-screen max-w-2xl flex-col items-start justify-center gap-4 p-6">
      <h1 className="text-2xl font-semibold">Grafana</h1>
      <p className="text-sm text-muted-foreground">
        Open the dashboard in a new tab:
      </p>
      <Link className="text-blue-600 underline" href="http://localhost:3100" target="_blank">
        http://localhost:3100
      </Link>
    </main>
  );
}
