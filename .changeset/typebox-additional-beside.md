---
'schema-truth': patch
---

TypeBox holds `additionalProperties` beside `allOf` / `anyOf` / `oneOf`, as the other targets do. The keyword was dropped there, so `{ allOf: [...], additionalProperties: false }` accepted any extra key. The node is now intersected with an object closed over its own `properties` and `patternProperties` (or one of the other JSON types, which `additionalProperties` does not read).
