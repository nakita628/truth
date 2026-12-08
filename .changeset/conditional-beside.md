---
'schema-truth': patch
---

An `if` / `then` / `else` beside an `allOf`, `anyOf` or `oneOf`, or on a schema with no `type`, is checked in every target. It was dropped: `{ oneOf: [{ type: 'object' }], if: { required: ['a'] }, then: { required: ['b'] } }` took `{ a: 1 }`.
