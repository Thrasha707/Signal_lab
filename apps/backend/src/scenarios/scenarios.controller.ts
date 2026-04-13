import { Body, Controller, Get, Post } from "@nestjs/common";

import { RunScenarioDto } from "./run-scenario.dto";
import { ScenariosService } from "./scenarios.service";

@Controller("api/scenarios")
export class ScenariosController {
  constructor(private readonly scenariosService: ScenariosService) {}

  @Post("run")
  run(@Body() body: RunScenarioDto) {
    return this.scenariosService.run(body);
  }

  @Get()
  list() {
    return this.scenariosService.getRecent();
  }
}
