
### Attack 3 — Login brute force
- Endpoint: POST /api/v1/auth/login
- Test: 6 incorrect login attempts
- Actual: 5 × 401, followed by 1 × 429
- Retry-After: 900 seconds
- Result: PASS

### Registration rate limiting
- Endpoint: POST /api/v1/auth/register
- Test: 4 registration attempts
- Actual: 3 × 201, followed by 1 × 429
- Result: PASS

### Attack 3: Brute-force login

- Attack: Six consecutive login attempts with incorrect credentials.
- Expected: First five return 401; sixth returns 429.
- Actual: 401, 401, 401, 401, 401, 429.
- Retry-After: 900 seconds.
- Result: PASS.
- Protection: Login rate limit of 5 attempts per 15 minutes.