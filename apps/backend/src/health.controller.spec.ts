import { HealthController } from "./health.controller";

describe("HealthController", () => {
  let controller: HealthController;

  beforeEach(() => {
    controller = new HealthController();
  });

  it("returns ok status with timestamp", () => {
    const result = controller.getHealth();

    expect(result.status).toBe("ok");
    expect(typeof result.timestamp).toBe("string");
    expect(new Date(result.timestamp).toString()).not.toBe("Invalid Date");
  });
});
