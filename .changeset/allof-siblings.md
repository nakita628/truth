---
'schema-truth': patch
---

A `oneOf` or an `anyOf` beside an `allOf`, and a `type` (other than `object`) with its keywords beside an `allOf`, apply together with the `allOf` in every target. Only the union, or only the `allOf` members, was read: `{ anyOf: [integer, string], allOf: [{ minimum: 5 }] }` took `1`, and `{ type: 'string', allOf: [{ minLength: 1 }] }` took `42`.
