import { ValidationPipe } from "@nestjs/common";
import { NestFactory } from "@nestjs/core";
import { DocumentBuilder, SwaggerModule } from "@nestjs/swagger";
import * as Sentry from "@sentry/node";

import { AppModule } from "./app.module";
import { AllExceptionsFilter } from "./shared/all-exceptions.filter";

async function bootstrap() {
  if (process.env.SENTRY_DSN && !process.env.SENTRY_DSN.includes("examplePublicKey")) {
    Sentry.init({ dsn: process.env.SENTRY_DSN });
  }

  const app = await NestFactory.create(AppModule);
  app.enableCors();
  app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true }));
  app.useGlobalFilters(new AllExceptionsFilter());

  const config = new DocumentBuilder().setTitle("Signal Lab API").setVersion("1.0").build();
  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup("api/docs", app, document);

  await app.listen(process.env.BACKEND_PORT ? Number(process.env.BACKEND_PORT) : 3001);
}

void bootstrap();
