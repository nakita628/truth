---
'schema-truth': patch
---

TypeBox holds `required` beside a record. `{ additionalProperties: { type: 'string' }, required: ['a'] }` was `Type.Record(...)` with a `required` option, which `Value.Check` ignores, so `{}` was accepted. A required key is now declared as a property holding what every key holds: `Type.Object({ a: Type.String() }, { additionalProperties: Type.String() })`.
