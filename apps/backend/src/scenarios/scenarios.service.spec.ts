import { BadRequestException, HttpException, InternalServerErrorException } from "@nestjs/common";
import * as Sentry from "@sentry/node";

import { scenarioRunDurationSeconds, scenarioRunsTotal } from "../metrics";
import { PrismaService } from "../prisma.service";
import { ScenariosService } from "./scenarios.service";

jest.mock("../metrics", () => ({
  scenarioRunsTotal: { inc: jest.fn() },
  scenarioRunDurationSeconds: { observe: jest.fn() }
}));

jest.mock("@sentry/node", () => ({
  addBreadcrumb: jest.fn(),
  captureException: jest.fn()
}));

describe("ScenariosService", () => {
  const prismaMock = {
    scenarioRun: {
      create: jest.fn(),
      findMany: jest.fn()
    }
  };

  let service: ScenariosService;

  beforeEach(() => {
    jest.clearAllMocks();
    service = new ScenariosService(prismaMock as unknown as PrismaService);
  });

  it("creates successful run and updates metrics", async () => {
    prismaMock.scenarioRun.create.mockResolvedValueOnce({
      id: "run-1",
      type: "success",
      status: "completed",
      duration: 3,
      createdAt: new Date().toISOString()
    });

    const result = await service.run({ type: "success", name: "smoke" });

    expect(result.id).toBe("run-1");
    expect(prismaMock.scenarioRun.create).toHaveBeenCalled();
    expect(scenarioRunsTotal.inc).toHaveBeenCalledWith({ type: "success", status: "completed" });
    expect(scenarioRunDurationSeconds.observe).toHaveBeenCalled();
  });

  it("throws BadRequestException for validation_error", async () => {
    prismaMock.scenarioRun.create.mockResolvedValueOnce({
      id: "run-validation",
      type: "validation_error",
      status: "error_validation",
      duration: 1
    });

    await expect(service.run({ type: "validation_error" })).rejects.toBeInstanceOf(BadRequestException);
    expect(scenarioRunsTotal.inc).toHaveBeenCalledWith({ type: "validation_error", status: "error" });
    expect(Sentry.addBreadcrumb).toHaveBeenCalled();
  });

  it("throws InternalServerErrorException for system_error", async () => {
    prismaMock.scenarioRun.create.mockResolvedValueOnce({
      id: "run-system",
      type: "system_error",
      status: "error_system",
      duration: 1
    });

    await expect(service.run({ type: "system_error" })).rejects.toBeInstanceOf(
      InternalServerErrorException
    );
    expect(scenarioRunsTotal.inc).toHaveBeenCalledWith({ type: "system_error", status: "error" });
    expect(Sentry.captureException).toHaveBeenCalled();
  });

  it("throws teapot response for teapot scenario", async () => {
    prismaMock.scenarioRun.create.mockResolvedValueOnce({
      id: "run-teapot",
      type: "teapot",
      status: "teapot",
      duration: 1
    });

    await expect(service.run({ type: "teapot" })).rejects.toBeInstanceOf(HttpException);
    expect(scenarioRunsTotal.inc).toHaveBeenCalledWith({ type: "teapot", status: "teapot" });
  });
});
