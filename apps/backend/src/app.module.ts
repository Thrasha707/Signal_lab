import { Module } from "@nestjs/common";
import { ConfigModule } from "@nestjs/config";
import { APP_INTERCEPTOR } from "@nestjs/core";

import { HealthController } from "./health.controller";
import { MetricsController } from "./metrics.controller";
import { PrismaService } from "./prisma.service";
import { ScenariosController } from "./scenarios/scenarios.controller";
import { ScenariosService } from "./scenarios/scenarios.service";
import { RequestMetricsInterceptor } from "./shared/request-metrics.interceptor";

@Module({
  imports: [ConfigModule.forRoot({ isGlobal: true })],
  controllers: [HealthController, ScenariosController, MetricsController],
  providers: [
    PrismaService,
    ScenariosService,
    {
      provide: APP_INTERCEPTOR,
      useClass: RequestMetricsInterceptor
    }
  ]
})
export class AppModule {}
