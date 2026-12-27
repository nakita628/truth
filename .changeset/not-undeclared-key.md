---
'schema-truth': patch
---

Zod, Valibot, Effect: a `not` on an object sees a key the object does not declare. `{ "type": "object", "properties": { "a": {} }, "not": { "required": ["b"] } }` accepted `{ "b": 1 }`. Such an object keeps its undeclared keys, as one with an `if` does.
