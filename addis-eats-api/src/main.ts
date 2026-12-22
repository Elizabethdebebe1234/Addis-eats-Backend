
import { NestFactory } from "@nestjs/core";
import {
  Logger as NestLogger,
  ValidationPipe,
  VersioningType,
} from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { Logger } from "nestjs-pino";
import {
  DocumentBuilder,
  SwaggerModule,
} from "@nestjs/swagger";
import { writeFileSync } from "fs";
import helmet from "helmet";
import { json, urlencoded } from "express";
import { join } from "path";
import { NestExpressApplication } from "@nestjs/platform-express";

import { AppModule } from "./app.module";
import { AllExceptionsFilter } from "./common/filters/all-exceptions.filter";

async function bootstrap(): Promise<void> {
  const app = await NestFactory.create<NestExpressApplication>(
    AppModule,
    {
      bufferLogs: true,
      bodyParser: false,
    },
  );

  const configService = app.get(ConfigService);

  app.useLogger(app.get(Logger));

  app.use(json({ limit: "1mb" }));
  app.use(urlencoded({ extended: true, limit: "1mb" }));

  app.use(helmet());

  // Serve files from the public folder.
  app.useStaticAssets(join(process.cwd(), "public"));

  app.setGlobalPrefix("api");

  app.enableVersioning({
    type: VersioningType.URI,
    defaultVersion: "1",
  });

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
      transformOptions: {
        enableImplicitConversion: false,
      },
      stopAtFirstError: false,
      disableErrorMessages: false,
    }),
  );

  app.useGlobalFilters(new AllExceptionsFilter());

  const allowedOrigins = (
    configService.get<string>("CORS_ORIGINS") ?? ""
  )
    .split(",")
    .map((origin) => origin.trim())
    .filter(Boolean);

  app.enableCors({
    origin: allowedOrigins,
    credentials: true,
    methods: ["GET", "POST", "PATCH", "PUT", "DELETE", "OPTIONS"],
    allowedHeaders: [
      "Content-Type",
      "Authorization",
      "x-api-key",
      "x-request-id",
    ],
    maxAge: 86400,
  });

  const swaggerConfig = new DocumentBuilder()
    .setTitle("Addis Eats API")
    .setDescription(
      "API for browsing restaurants and dishes, creating food orders, tracking order status, and managing restaurant operations. Prices are represented in whole santim (100 santim = 1 ETB).",
    )
    .setVersion("1.0")
    .addTag("Orders", "Create and manage customer orders")
    .addTag("Restaurants", "Browse and manage restaurants")
    .addTag("Dishes", "Browse and manage restaurant dishes")
    .addApiKey(
      {
        type: "apiKey",
        name: "x-api-key",
        in: "header",
        description: "API key required by protected endpoints",
      },
      "api-key",
    )
    .build();

  const document = SwaggerModule.createDocument(app, swaggerConfig);

  if (configService.get<string>("EXPORT_OPENAPI") === "1") {
    writeFileSync(
      "openapi.json",
      JSON.stringify(document, null, 2),
    );
 NestLogger.log("OpenAPI document exported to openapi.json");

    await app.close();
    return;
  }

  if (configService.get<string>("NODE_ENV") !== "production") {
    SwaggerModule.setup("docs", app, document, {
      swaggerOptions: {
        persistAuthorization: true,
      },
    });
  }

  const port = configService.get<number>("PORT", 3000);

  await app.listen(port);
}

bootstrap();
