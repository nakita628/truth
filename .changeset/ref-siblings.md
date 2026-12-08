---
'schema-truth': patch
---

The keywords written beside a `$ref` apply together with the schema it names, in every target, as JSON Schema 2019-09 and later and OpenAPI 3.1 read them. `{ $ref, type: 'array', minItems: 1 }` took an empty list and `{ $ref, maxLength: 3 }` any text, since only the reference was read; each is now the `allOf` of the reference and the keywords. A `type` written alone beside a `$ref` is left as it was.
