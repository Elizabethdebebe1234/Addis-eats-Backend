# Addis Eats API Standard

## Naming
- Use plural nouns for collections.
- Use lowercase and hyphenated names.
- Do not use verbs in resource paths.
- Use nesting to show relationships, with a maximum of two levels.
- Put filters in query parameters.

## Versioning
- Use URI versioning.
- All API routes use `/api/v1`.
- Version the entire API consistently.

## Methods
- GET reads resources.
- POST creates resources.
- PUT replaces an entire resource.
- PATCH updates part of a resource.
- DELETE removes a resource and is idempotent.

## Responses
- Collections use `{ items, total, limit, offset }`.
- Single resources return the object itself.
- Errors use `{ statusCode, error, message, path, requestId }`.

## Query Controls
Reserved query parameters:
- `limit` — maximum 50.
- `offset` — number of records to skip.
- `sort` — sorting; a leading minus means descending.
- `fields` — select response fields.
- `q` — free-text search.
- `after` — cursor pagination.

Filters use the field name, for example `?status=PENDING`.

## Status Codes
- 200 — successful request.
- 201 — resource created, with a Location header.
- 204 — successful deletion, with an empty body.
- 400 — invalid request or validation error.
- 404 — resource not found.
- 409 — conflicting operation.
- 500 — unexpected server error.