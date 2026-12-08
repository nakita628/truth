---
'schema-truth': patch
---

Array, string and numeric keywords on a schema with no `type` are checked in every target: `{ minItems: 1 }` refuses an empty list and lets any value that is not a list through, as JSON Schema reads it. Such a schema used to accept every value. This also covers a size written beside a `$ref` without `type: 'array'`, and an array keyword alone in an `allOf` member.
