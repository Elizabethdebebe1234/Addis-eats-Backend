\# Addis Eats — Design



\## 1. Purpose and Scope



Addis Eats is a REST API built with Node.js and NestJS for a food-ordering platform. It supports restaurant and dish discovery, customer authentication, order creation and retrieval, support messages, and image uploads. The system uses modular NestJS architecture, DTO validation, role-based access control, and service-layer business logic.



\### Out of scope



Payment processing, a production database schema, and a complete production notification system are outside the currently verified implementation. Redis and BullMQ background processing are not yet verified. The project currently uses in-memory data in several areas. Database persistence and schema constraints will be designed in Module 5.



\## 2. Data Model



\### 2.1 Entity relationship diagram



```mermaid

erDiagram

&#x20;   USER ||--o{ ORDER : places

&#x20;   USER o|--o{ ORDER : delivers

&#x20;   USER ||--o| RESTAURANT : owns

&#x20;   RESTAURANT ||--o{ DISH : offers

&#x20;   RESTAURANT ||--o{ ORDER : receives

&#x20;   ORDER ||--|{ ORDER\_LINE : contains

&#x20;   DISH ||--o{ ORDER\_LINE : referenced\_by

&#x20;   USER ||--o{ SUPPORT\_MESSAGE : submits



&#x20;   USER {

&#x20;       string id PK

&#x20;       string email UK

&#x20;       string passwordHash

&#x20;       string role

&#x20;   }



&#x20;   RESTAURANT {

&#x20;       int id PK

&#x20;       string name

&#x20;       boolean isOpen

&#x20;   }



&#x20;   DISH {

&#x20;       int id PK

&#x20;       int restaurantId FK

&#x20;       string name

&#x20;       int priceSantim

&#x20;   }



&#x20;   ORDER {

&#x20;       int id PK

&#x20;       string customerId FK

&#x20;       string courierId FK

&#x20;       int restaurantId FK

&#x20;       string status

&#x20;       int totalSantim

&#x20;       string area

&#x20;   }



&#x20;   ORDER\_LINE {

&#x20;       int id PK

&#x20;       int orderId FK

&#x20;       int dishId FK

&#x20;       int quantity

&#x20;       int priceSantim

&#x20;   }



&#x20;   SUPPORT\_MESSAGE {

&#x20;       int id PK

&#x20;       string userId FK

&#x20;       string message

&#x20;       string category

&#x20;       string urgency

&#x20;   }

```



\*\*Relationship notes\*\*



\- A customer can place many orders.

\- A courier can be assigned many orders. `courierId` is optional because an order can exist before a courier is assigned.

\- A restaurant offers many dishes and receives many orders.

\- An order contains one or more order lines.

\- Each order line references a dish and records the quantity and price used for the order.

\- A user can submit many support messages.

\- The restaurant ownership relationship should be represented with the appropriate user-to-restaurant foreign key when database persistence is implemented.



\*\*Persistence note:\*\* This diagram describes the intended relational model. It does not claim that all these foreign keys or tables already exist in the current application.



\### 2.2 Invariants and enforcement



| Invariant | Enforcement point | Database enforcement planned |

|---|---|---|

| An order must contain at least one line | CreateOrderDto validation; verify `@ArrayMinSize(1)` | CHECK/relationship constraints where appropriate |

| Quantity must be at least 1 | Order-line DTO validation; verify `@Min(1)` | CHECK constraint |

| Order total must equal the sum of its lines | OrdersService during order creation | Transaction and consistency checks |

| Every dish in an order must belong to its restaurant | OrdersService during order creation | Foreign keys and service validation |

| Order status must follow allowed transitions | OrdersService status update logic; verify transition rules | Not fully enforceable with a simple foreign key |

| Delivered and cancelled orders are terminal | Status transition logic | Additional database constraint or transaction logic |

| User email must be unique | UsersService registration logic | UNIQUE constraint |

| Courier assignment may be absent before dispatch | Order model | Nullable courier foreign key |



\*\*Important implementation note:\*\* The current Day 70 runtime tests verified order creation and retrieval. They did not prove every invariant above. Where the exact DTO or service enforcement has not been checked, it must be verified before claiming it is enforced.



\### 2.3 Order status machine



The intended status transitions are:



| Current status | Next status | Responsible role |

|---|---|---|

| PENDING | PREPARING | Restaurant |

| PENDING | CANCELLED | Customer or restaurant |

| PREPARING | ON\_THE\_WAY | Courier |

| PREPARING | CANCELLED | Restaurant |

| ON\_THE\_WAY | DELIVERED | Courier |



`DELIVERED` and `CANCELLED` are terminal states. Any transition not listed above should be rejected with HTTP 409 Conflict.



```mermaid

stateDiagram-v2

&#x20;   \[\*] --> PENDING

&#x20;   PENDING --> PREPARING : Restaurant accepts

&#x20;   PENDING --> CANCELLED : Customer / Restaurant

&#x20;   PREPARING --> ON\_THE\_WAY : Courier collects

&#x20;   PREPARING --> CANCELLED : Restaurant

&#x20;   ON\_THE\_WAY --> DELIVERED : Courier delivers

&#x20;   DELIVERED --> \[\*]

&#x20;   CANCELLED --> \[\*]

```



This is the intended state machine. Compare it with the current `OrdersService` implementation and record any missing or extra transitions in Section 7.



\### 2.4 Entity, storage, and response mapping



| Resource | Internal or stored field | API response consideration |

|---|---|---|

| User | `id`, `email`, `passwordHash`, `role` | Never return `passwordHash` |

| User | Refresh-token hash, if stored | Never return the hash |

| Restaurant | `id`, `name`, `isOpen` | Return public restaurant information |

| Dish | `id`, `restaurantId`, `name`, `priceSantim` | Return price in integer santim |

| Order | `id`, `customerId`, `restaurantId`, `status` | Return order information permitted by access policy |

| Order | `totalSantim` | Return integer santim |

| Order line | `dishId`, `quantity`, `priceSantim` | Preserve the price used at order time |

| Support message | Message and classification fields | Do not expose internal secrets or provider credentials |



\*\*OrderLine design decision:\*\* The intended model captures the dish price at the time the order is placed. This protects historical orders from later catalogue price changes. The current implementation must be checked: Day 70's successful order response showed `priceSantim: 12000`, but that test alone does not prove the price is stored independently of the dish catalogue.



\## 3. API Contract



Base URL: `http://localhost:3000/api/v1`



The application currently has 19 route decorator occurrences across its controller files. The table below records the known controller routes. Confirm controller prefixes, authorization decorators, and response DTOs against the source before treating any unverified detail as final.



| Method | Endpoint | Access | Success |

|---|---|---|---|

| POST | `/auth/register` | Public | 201 |

| POST | `/auth/login` | Public | 200 |

| GET | `/dishes` | Public | 200 |

| GET | `/dishes/:id` | Public | 200 |

| POST | `/dishes` | Staff | 201 |

| GET | `/orders` | Authenticated; role and ownership rules apply | 200 |

| PATCH | `/orders/:id/status` | Courier or staff, subject to policy | 200 |

| DELETE | `/orders/:id` | Customer or staff, subject to policy | Verify actual status |

| GET | `/orders/:id` | Authenticated; ownership policy applies | 200 |

| POST | `/orders` | Customer | 201 |

| GET | `/restaurants/:id/orders` | Verify controller authorization | 200 |

| GET | `/restaurants` | Public | 200 |

| GET | `/restaurants/:id` | Public | 200 |

| POST | `/support` | Verify controller prefix and authorization | 201 |

| POST | `/uploads/restaurants/:id/image` | Verify role requirements | 201 |

| POST | `/uploads/dishes/:id/image` | Verify role requirements | 201 |

| GET | `/` | Public | 200 |

| GET | `/health` | Public | 200 |

| GET | Block controller route | Verify controller prefix | Verify |



\*\*Route inventory note:\*\* The final row's full URL prefix must be read from `src/block.controller.ts`. The support and upload prefixes must also be confirmed from their `@Controller()` decorators. This table has 19 entries to match the source scan; do not invent a route prefix to fill an unknown.



\### API behavior verified on Day 70



\- `GET /api/v1/restaurants` returned restaurant records.

\- `GET /api/v1/dishes?restaurantId=1` returned dishes for restaurant 1.

\- `GET /api/v1/orders` without a token returned HTTP 401.

\- Customer login succeeded.

\- Authenticated order listing succeeded.

\- Customer order creation succeeded and returned order ID 4.

\- Retrieving order ID 4 succeeded.



\### Endpoint gaps to consider



\- `GET /restaurants/:id/dishes` — a dedicated restaurant menu endpoint is not present in the current route inventory.

\- `PATCH /dishes/:id` — editing a dish is not currently listed.

\- `POST /auth/logout` — logout is not currently listed.

\- `GET /orders/:id/receipt` — out of scope for this iteration.

\- Payment endpoints — out of scope.

\- `DELETE /users/:id` — account deletion is not currently listed.



\## 4. Architecture



\### 4.1 Layer diagram



```mermaid

flowchart TB

&#x20;   HTTP\["HTTP / WebSocket Layer<br/>Controllers and Gateways"]

&#x20;   APP\["Application Layer<br/>Services"]

&#x20;   DOMAIN\["Domain Layer<br/>Policies and Business Rules"]

&#x20;   INFRA\["Infrastructure Layer<br/>Repositories, Storage, Mail, AI, Queues"]



&#x20;   HTTP --> APP

&#x20;   APP --> DOMAIN

&#x20;   APP --> INFRA

```



\*\*Layer responsibilities\*\*



1\. \*\*HTTP layer:\*\* Receives requests, validates input through DTOs and delegates work to services. It should not contain business rules.

2\. \*\*Application layer:\*\* Services coordinate operations and enforce application workflows.

3\. \*\*Domain layer:\*\* Holds business rules, policies, and order status transition rules. It should not depend on HTTP or infrastructure frameworks.

4\. \*\*Infrastructure layer:\*\* Provides persistence, file storage, email, AI provider, and queue implementations behind interfaces.



Dependencies should point inward or downward through defined interfaces. A service should not import a controller, and domain rules should not depend on HTTP request objects.



\### 4.2 NestJS module graph



```mermaid

flowchart TD

&#x20;   APP\["AppModule"]

&#x20;   CONFIG\["ConfigModule"]

&#x20;   AUTH\["AuthModule"]

&#x20;   USERS\["UsersModule"]

&#x20;   ORDERS\["OrdersModule"]

&#x20;   REST\["RestaurantsModule"]

&#x20;   DISHES\["DishesModule"]

&#x20;   STORAGE\["StorageModule"]

&#x20;   UPLOADS\["UploadsModule"]

&#x20;   AI\["AiModule"]

&#x20;   SUPPORT\["SupportModule"]

&#x20;   NOTIFY\["NotificationsModule<br/>Not active in current AppModule"]

&#x20;   MAINT\["MaintenanceModule<br/>Not active in current AppModule"]



&#x20;   APP --> CONFIG

&#x20;   APP --> AUTH

&#x20;   APP --> USERS

&#x20;   APP --> ORDERS

&#x20;   APP --> REST

&#x20;   APP --> STORAGE

&#x20;   APP --> UPLOADS

&#x20;   APP --> AI

&#x20;   APP --> SUPPORT

&#x20;   ORDERS --> DISHES

&#x20;   ORDERS --> REST

&#x20;   ORDERS --> USERS

&#x20;   ORDERS --> AUTH

&#x20;   APP -.-> NOTIFY

&#x20;   APP -.-> MAINT

```



\*\*Current status:\*\* NotificationsModule and MaintenanceModule exist in the source tree but are not active imports in the current AppModule configuration. Redis/BullMQ processing remains unverified and is documented in `GAPS.md`.



\## 5. Cross-Cutting Concerns



| Concern | Current mechanism | Design statement |

|---|---|---|

| Authentication | JWT authentication guard | Protected routes require a valid access token |

| Authorization | RolesGuard and order ownership policy | Role permissions and resource ownership are checked |

| Validation | Global ValidationPipe and DTO validation | Invalid request data is rejected |

| Error handling | AllExceptionsFilter | Errors are returned through a consistent response format |

| Request tracking | Request ID middleware | Requests can be correlated in logs |

| Logging | Logging interceptor / configured logger | Request activity is logged without exposing secrets |

| Configuration | ConfigModule and Joi validation | Required environment variables should be validated at startup |

| Rate limiting | ThrottlerModule and global guard | Requests are rate limited |

| Asynchronous work | BullMQ modules exist but are not currently active | Durable background work must be enabled and verified before production use |



Additional observations:



\- Swagger documentation is available at `/docs`.

\- API routes use the `/api/v1` prefix.

\- Helmet and CORS are configured in the application bootstrap.

\- A health endpoint exists at `/health`.

\- Redis/BullMQ, production metrics, and full distributed tracing are not verified as active.



\## 6. Architecture Decision Records



\### D1 — Store money as integer santim



\*\*Context:\*\* Floating-point values can create rounding errors in financial calculations.



\*\*Decision:\*\* Store prices, order-line prices, and totals as integer santim.



\*\*Consequence:\*\* Calculations remain predictable; formatting into currency units happens at the API or presentation boundary.



\*\*Status:\*\* Accepted.



\### D2 — Return 404 for inaccessible resource-level lookups



\*\*Context:\*\* Returning 403 for a resource that a user does not own can reveal that the resource exists.



\*\*Decision:\*\* Use 404 for resource-level access refusals where the ownership policy requires hiding the resource. Use 403 for action-level refusals on a resource the caller is allowed to see.



\*\*Consequence:\*\* This reduces resource enumeration but can make permission debugging less direct. Internal logs should preserve the actual reason.



\*\*Status:\*\* Intended policy; verify consistency across controllers.



\### D3 — Keep persistence behind repository interfaces



\*\*Context:\*\* Business services should not depend directly on a particular database implementation.



\*\*Decision:\*\* Use repository interfaces so storage implementations can change without rewriting business rules.



\*\*Consequence:\*\* The project can move toward PostgreSQL in Module 5 while keeping application logic separated from persistence.



\*\*Status:\*\* Intended architecture; verify which repositories currently use in-memory implementations.



\### D4 — Background notifications must be retryable



\*\*Context:\*\* Sending an email inside an order request can make order creation depend on an external mail provider.



\*\*Decision:\*\* Use a durable queue for background notification work, with retries and idempotent job identifiers.



\*\*Consequence:\*\* A temporary email or Redis failure should not silently lose an order confirmation. The current queue integration is not yet verified.



\*\*Status:\*\* Planned; Redis/BullMQ remains a known gap.



\### D5 — Do not integrate payments in this capstone iteration



\*\*Context:\*\* Payment processing introduces provider integration, security, reconciliation, and additional failure handling.



\*\*Decision:\*\* Keep payment processing outside the current capstone scope.



\*\*Consequence:\*\* Orders can be created and tracked, but the API does not claim to collect or reconcile real payments.



\*\*Status:\*\* Accepted.



\## 7. Known Divergences



These are design targets and items to verify, not claims that every issue has already been proven in the source.



| # | Intended design | Current observation / verification needed | Planned day |

|---|---|---|---|

| 1 | Order lines preserve the purchase-time unit price | Verify whether the service stores a price snapshot or derives it from the current dish | 72 |

| 2 | Order status follows only the six documented transitions | Compare the actual status update logic with the state machine | 72 |

| 3 | Collection endpoints use a consistent paginated response | Dish listing currently returned an array in the Day 70 test | 72 |

| 4 | Restaurants expose a dedicated menu endpoint | `GET /restaurants/:id/dishes` is absent from the current route inventory | 72 |

| 5 | Users can explicitly log out and invalidate refresh credentials | A logout endpoint is absent from the current route inventory | 73 |

| 6 | Background notifications and maintenance jobs are durable | Redis/BullMQ modules are not active in the current AppModule | 73 |



\### Day 70 gaps carried forward



\- Redis connection and BullMQ workers have not been verified.

\- Background order confirmation notifications are temporarily disabled.

\- Maintenance jobs have not been verified.

\- Live OpenAI provider configuration has not been verified.

\- Telemetry credentials are placeholders and telemetry is not confirmed active.



These divergences will be reviewed and either fixed or retained as documented limitations during Days 72–74.



\---



\*\*Document status:\*\* Day 71 design draft. Verify every route prefix, authorization rule, response shape, and invariant against the actual source code before calling the design final.

