---
'schema-truth': patch
---

Zod, Valibot, Effect and ArkType: in a query, header, path or cookie parameter, a `not`, an `if` / `then` / `else`, a `contains` or a `dependentSchemas` checks the value read from the text. Its schema was generated to read text, so Valibot and ArkType took `page=1` for `{ "type": "integer", "not": { "type": "integer", "maximum": 2 } }` and refused valid requests for others. A `not` beside an `allOf`, an `anyOf` or a `oneOf` is checked in a parameter too.
