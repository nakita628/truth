---
'schema-truth': patch
---

TypeBox: an object with `additionalProperties: true` and no properties is `Type.Record(Type.String(), Type.Any())`, which refuses a value that is not an object. It was `Type.Any()`.
