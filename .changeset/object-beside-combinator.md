---
'schema-truth': patch
---

Object keywords beside `allOf` / `anyOf` / `oneOf` (`properties`, `required`, `patternProperties`, `minProperties`, ...) are checked: the node becomes an `allOf` of an open object member holding them (applying when the value is an object) and the combinator, in Zod, Valibot, Effect, ArkType and TypeBox. They were dropped before, so `{ allOf: [{ type: 'object' }], properties: { a: { type: 'string' } } }` accepted `{ a: 1 }`. TypeBox also declares the `required` keys of an object with no `properties` as unknown properties, since it ignores a `required` option alone.
