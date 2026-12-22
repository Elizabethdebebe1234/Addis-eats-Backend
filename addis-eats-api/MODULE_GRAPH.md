
# Day 70 — Module Graph

## 1. Active Application Modules

The following diagram represents the current active application module structure.

```mermaid
flowchart TD
    A[AppModule]

    A --> B[ConfigModule]
    A --> C[ScheduleModule]
    A --> D[ThrottlerModule]
    A --> E[LoggerModule]
    A --> F[ObserveModule]

    A --> G[AuthModule]
    A --> H[UsersModule]
    A --> I[OrdersModule]
    A --> J[RestaurantsModule]
    A --> K[StorageModule]
    A --> L[UploadsModule]
    A --> M[AiModule]
    A --> N[SupportModule]

    I --> O[DishesModule]
    I --> P[EventEmitterModule]
    I --> G
    I --> H
    I --> J
```

## 2. Global Application Concerns

The application centralizes cross-cutting concerns:

- ConfigModule: environment configuration and validation.
- ThrottlerModule: request rate limiting.
- LoggerModule: structured application logging.
- JwtAuthGuard: authentication.
- RolesGuard: role-based access control.
- LoggingInterceptor: request logging.
- TimeoutInterceptor: request timeout handling.
- RequestIdMiddleware: request identification.

Helmet, CORS, Swagger, URI versioning, and HTTP body parsing are configured during application bootstrap.

## 3. Authentication Flow

```mermaid
flowchart TD
    A[Incoming Request] --> B[ThrottlerGuard]
    B --> C[JwtAuthGuard]
    C --> D[RolesGuard]
    D --> E[Controller]
    E --> F[Service]
    F --> G[Repository or Provider]
    G --> H[Response]
```

Public routes can bypass JWT authentication using the Public decorator.

Protected routes require a valid access token and the appropriate role.

## 4. Order Flow

```mermaid
flowchart TD
    A[Customer Request] --> B[JWT Authentication]
    B --> C[Role Authorization]
    C --> D[OrdersController]
    D --> E[OrderService]
    E --> F[Validate Restaurant]
    F --> G[Validate Dishes]
    G --> H[Calculate Total]
    H --> I[Save Order]
    I --> J[Return Order]
```

Background notification processing is currently disabled until Redis and BullMQ are configured and verified.

## 5. Temporarily Excluded Modules

The following modules remain in the source tree but are not currently imported into the active AppModule:

- NotificationsModule
- MaintenanceModule

They depend on BullMQ workers and a working Redis connection.

They should be re-enabled after the Redis integration is verified.
```
