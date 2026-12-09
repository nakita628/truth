---
'schema-truth': patch
---

TypeBox: an `unevaluatedProperties` that holds a schema beside `anyOf` / `oneOf` is read. `{ oneOf: [...], unevaluatedProperties: { type: 'string' } }` used to let an unevaluated key through whatever its value; it is now `Type.Intersect([Type.Union([...])], { unevaluatedProperties: Type.String() })`, which TypeBox checks itself. `patternProperties` beside it are held in the same intersection.
