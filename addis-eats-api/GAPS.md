
# Day 70 — Integration Gaps

## Purpose

This document records incomplete integrations, known limitations, and technical debt discovered during the Day 70 capstone integration.

The purpose is to make outstanding work visible rather than hide incomplete features.

## 1. Redis and BullMQ

**Status:** Not verified at runtime.

The project contains BullMQ-related notification and maintenance modules. However, Redis is not currently available and the application previously failed during startup because a BullMQ worker could not obtain a connection.

For stable core API startup, the notification and maintenance modules have temporarily been excluded from the active application module imports.

### Impact

- Background notification processing is unavailable.
- Order confirmation email jobs are not currently enqueued.
- Maintenance jobs are not currently processed.
- Queue retry and idempotency behavior has not been verified in the final integrated runtime.

### Required follow-up

1. Configure a working Redis instance.
2. Verify the REDIS_URL environment variable.
3. Re-enable the BullMQ modules.
4. Verify worker startup and queue processing.
5. Test order confirmation jobs and duplicate job prevention.
6. Test the maintenance queue.

## 2. Order Confirmation Notifications

**Status:** Temporarily disabled.

The order creation flow currently saves an order without invoking the background notification service.

A TODO comment remains in the order service to identify where notifications should be restored.

### Required follow-up

- Reconnect NotificationsService and NotificationsQueueService.
- Enqueue the order confirmation job after successful order creation.
- Verify that duplicate jobs are prevented.
- Verify email delivery using the configured mail provider.

## 3. OpenAI Integration

**Status:** Requires environment configuration for live provider testing.

The AI module contains the integration structure, but a valid OPENAI_API_KEY is required to test the live provider.

The fake AI implementation can be used for local development and deterministic testing.

### Required follow-up

- Configure OPENAI_API_KEY securely.
- Verify the selected model.
- Test timeout and retry behavior.
- Verify fallback behavior when the provider is unavailable.

## 4. Telemetry

**Status:** Not connected.

The application currently has placeholder Observe credentials.

### Required follow-up

- Configure valid OBSERVE_APP_KEY and OBSERVE_APP_SECRET values.
- Verify that telemetry is received.
- Remove placeholder values from production configuration.

## 5. Final Order Flow Verification

**Status:** Pending.

The following must be verified using an authenticated customer account:

- Create an order using a valid restaurant and dish.
- Confirm the order is saved.
- Retrieve the created order.
- Verify the calculated total.
- Verify customer ownership restrictions.

## 6. Final Integration Checklist

- [x] Application TypeScript build succeeds.
- [x] NestJS application starts.
- [x] Restaurant listing works.
- [x] Dish listing works.
- [x] Customer login works.
- [x] Protected orders endpoint requires authentication.
- [x] Authenticated orders listing works.
- [x] Order creation verified.
- [x] Order retrieval verified.
- [ ] Redis connection verified.
- [ ] BullMQ workers verified.
- [ ] Background notifications verified.
- [ ] Maintenance jobs verified.
- [ ] Live OpenAI provider verified.
- [ ] Telemetry verified.
- [ ] Final clean-clone test completed.

## 7. Conclusion

The core API is operational for the features verified so far. Redis-dependent background processing, live external integrations, and the remaining end-to-end order checks are documented as outstanding work.

These gaps must be addressed before production deployment.
