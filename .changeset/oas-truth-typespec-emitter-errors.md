---
'oas-truth': patch
---

Refuse a TypeSpec program whose OpenAPI emitter reports an error for the document `parseOpenAPI` reads. The emitter leaves out the operation it reports (a `@route` with a query string is `@typespec/openapi3/path-query`) and returns the rest of the document, so `parseOpenAPI` returned `ok: true` without the operation, and hosts deleted the handler they had generated for it. Such a program now comes back as `{ ok: false, error }`, with each error's code and message, before anything is bundled (#656).
