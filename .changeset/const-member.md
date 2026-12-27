---
'schema-truth': patch
---

Zod, Valibot, Effect, TypeBox, ArkType: a `const` beside a `$ref`, or in an `allOf` member of its own, is checked. It was left out. A `const` or an `enum` beside an `int64`, or beside a number or a boolean read from a parameter, compares the value read. Effect: `const: null` type-checks.
