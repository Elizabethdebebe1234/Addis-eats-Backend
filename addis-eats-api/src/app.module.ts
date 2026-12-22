
import { Module, NestModule, MiddlewareConsumer } from "@nestjs/common";
import { APP_GUARD, APP_INTERCEPTOR } from "@nestjs/core";
import { ConfigModule, ConfigService } from "@nestjs/config";
import { LoggerModule } from "nestjs-pino";
import { randomUUID } from "crypto";
import { ThrottlerModule, ThrottlerGuard } from "@nestjs/throttler";
import { createObserveModule } from "@nestjs/observe";
import { ScheduleModule } from "@nestjs/schedule";
import { BullModule } from "@nestjs/bullmq";

import { AppController } from "./app.controller";
import { AppService } from "./app.service";
import { OrdersModule } from "./orders/orders.module";
import { RestaurantsModule } from "./restaurants/restaurants.module";
import { RequestIdMiddleware } from "./common/middleware/request-id.middleware";
import { RolesGuard } from "./common/guards/roles.guard";
import { LoggingInterceptor } from "./common/interceptors/logging.interceptor";
import { TimeoutInterceptor } from "./common/interceptors/timeout.interceptor";
import { UsersModule } from "./users/users.module";
import { AuthModule } from "./auth/auth.module";
import { JwtAuthGuard } from "./auth/jwt-auth.guard";
import { StorageModule } from "./storage/storage.module";
import { UploadsModule } from "./uploads/uploads.module";
import { envValidationSchema } from "./config/env.validation";
import { AiModule } from "./common/ai/ai.module";
import { SupportModule } from "./support/support.module";

export const { ObserveModule, ObserveInstrument } = createObserveModule();

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      validationSchema: envValidationSchema,
    }),

    BullModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => {
        const redisUrl = new URL(
          configService.getOrThrow<string>("REDIS_URL"),
        );

        return {
          connection: {
            host: redisUrl.hostname,
            port: Number(redisUrl.port || 6379),
            username: redisUrl.username
              ? decodeURIComponent(redisUrl.username)
              : undefined,
            password: redisUrl.password
              ? decodeURIComponent(redisUrl.password)
              : undefined,
            db: redisUrl.pathname
              ? Number(redisUrl.pathname.slice(1))
              : 0,
          },
        };
      },
    }),

    ScheduleModule.forRoot(),

    ThrottlerModule.forRoot([
      {
        name: "default",
        ttl: 60000,
        limit: 300,
      },
    ]),

    LoggerModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        pinoHttp: {
          level: configService.get<string>("LOG_LEVEL", "info"),

          genReqId: (req: any) => {
            const incomingId = req.headers["x-request-id"];

            return typeof incomingId === "string" && incomingId.trim()
              ? incomingId.trim()
              : randomUUID();
          },

          redact: {
            paths: [
              "req.headers.authorization",
              "req.headers['x-api-key']",
              "req.body.phone",
              "phone",
              "*.phone",
              "*.*.phone",
              "*.*.*.phone",
            ],
            censor: "[REDACTED]",
          },

          transport:
            configService.get<string>("NODE_ENV") === "development"
              ? {
                  target: "pino-pretty",
                  options: {
                    colorize: true,
                    singleLine: true,
                  },
                }
              : undefined,
        },
      }),
    }),

    ObserveModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        appKey: configService.get<string>("OBSERVE_APP_KEY"),
        appSecret: configService.get<string>("OBSERVE_APP_SECRET"),
        serviceId: "addis-eats-api",
      }),
    }),

    OrdersModule,
    RestaurantsModule,
    UsersModule,
    AuthModule,
    StorageModule,
    AiModule,
    UploadsModule,
    SupportModule,
  ],

  controllers: [AppController],

  providers: [
    AppService,

    {
      provide: APP_GUARD,
      useClass: ThrottlerGuard,
    },
    {
      provide: APP_GUARD,
      useClass: JwtAuthGuard,
    },
    {
      provide: APP_GUARD,
      useClass: RolesGuard,
    },

    {
      provide: APP_INTERCEPTOR,
      useClass: LoggingInterceptor,
    },
    {
      provide: APP_INTERCEPTOR,
      useClass: TimeoutInterceptor,
    },
  ],
})
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer.apply(RequestIdMiddleware).forRoutes("{*path}");
  }
}
