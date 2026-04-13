import {
  BadRequestException,
  HttpException,
  HttpStatus,
  Injectable,
  InternalServerErrorException
} from "@nestjs/common";
import * as Sentry from "@sentry/node";

import { scenarioRunDurationSeconds, scenarioRunsTotal } from "../metrics";
import { PrismaService } from "../prisma.service";
import { RunScenarioDto } from "./run-scenario.dto";

@Injectable()
export class ScenariosService {
  constructor(private readonly prisma: PrismaService) {}

  async run(input: RunScenarioDto) {
    const startedAt = Date.now();
    const durationSeconds = () => (Date.now() - startedAt) / 1000;

    if (input.type === "validation_error") {
      const duration = Date.now() - startedAt;
      const run = await this.prisma.scenarioRun.create({
        data: {
          type: input.type,
          status: "error_validation",
          duration,
          error: "Invalid scenario input",
          metadata: input.name ? { name: input.name } : undefined
        }
      });
      this.logRun("warn", {
        message: "Validation error scenario triggered",
        scenarioType: input.type,
        scenarioId: run.id,
        duration,
        error: "Invalid scenario input"
      });
      scenarioRunsTotal.inc({ type: input.type, status: "error" });
      scenarioRunDurationSeconds.observe({ type: input.type }, durationSeconds());
      Sentry.addBreadcrumb({ category: "scenario", message: "validation_error", level: "warning" });
      throw new BadRequestException("validation_error scenario requested");
    }

    if (input.type === "system_error") {
      const duration = Date.now() - startedAt;
      const run = await this.prisma.scenarioRun.create({
        data: {
          type: input.type,
          status: "error_system",
          duration,
          error: "Unhandled simulation error",
          metadata: input.name ? { name: input.name } : undefined
        }
      });
      this.logRun("error", {
        message: "System error scenario triggered",
        scenarioType: input.type,
        scenarioId: run.id,
        duration,
        error: "Unhandled simulation error"
      });
      scenarioRunsTotal.inc({ type: input.type, status: "error" });
      scenarioRunDurationSeconds.observe({ type: input.type }, durationSeconds());
      throw new InternalServerErrorException("Simulated system error");
    }

    if (input.type === "slow_request") {
      const delay = 2000 + Math.floor(Math.random() * 3000);
      await new Promise((resolve) => setTimeout(resolve, delay));
    }

    const duration = Date.now() - startedAt;
    const status = input.type === "slow_request" ? "completed_slow" : "completed";

    if (input.type === "teapot") {
      const run = await this.prisma.scenarioRun.create({
        data: {
          type: input.type,
          status: "teapot",
          duration,
          metadata: { easter: true, name: input.name ?? null }
        }
      });
      this.logRun("info", {
        message: "Teapot scenario completed",
        scenarioType: input.type,
        scenarioId: run.id,
        duration
      });
      scenarioRunsTotal.inc({ type: input.type, status: "teapot" });
      scenarioRunDurationSeconds.observe({ type: input.type }, durationSeconds());
      throw new HttpException({ signal: 42, message: "I'm a teapot" }, HttpStatus.I_AM_A_TEAPOT);
    }

    const run = await this.prisma.scenarioRun.create({
      data: {
        type: input.type,
        status,
        duration,
        metadata: input.name ? { name: input.name } : undefined
      }
    });

    this.logRun(input.type === "slow_request" ? "warn" : "info", {
      message: "Scenario completed",
      scenarioType: input.type,
      scenarioId: run.id,
      duration
    });
    scenarioRunsTotal.inc({ type: input.type, status });
    scenarioRunDurationSeconds.observe({ type: input.type }, durationSeconds());

    return run;
  }

  async getRecent() {
    return this.prisma.scenarioRun.findMany({
      orderBy: { createdAt: "desc" },
      take: 20
    });
  }

  private logRun(level: "info" | "warn" | "error", payload: Record<string, unknown>) {
    const line =
      JSON.stringify({
      timestamp: new Date().toISOString(),
      level,
      context: "scenario",
      ...payload
      }) + "\n";
    process.stdout.write(line);
    if (level === "error") {
      Sentry.captureException(new Error(String(payload.error ?? "Scenario error")));
    }
  }
}
