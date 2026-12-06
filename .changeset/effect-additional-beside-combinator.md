---
'schema-truth': patch
---

Effect now applies `additionalProperties` beside `allOf` / `anyOf` / `oneOf`. The keys the node leaves undeclared are checked on the input, before the node's structs decode it and drop them, so `{ "c": 1 }` is rejected by `{ allOf: [...], properties: { a: {}, b: {} }, additionalProperties: false }`. Zod, Valibot and ArkType already did this (#138).
