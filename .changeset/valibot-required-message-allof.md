---
'schema-truth': patch
---

Valibot: a required key whose schema is an `allOf` (a `$ref` with a `description` beside it, as OpenAPI 3.0 writes one) reports the `x-required-message` of its members when it is missing.
