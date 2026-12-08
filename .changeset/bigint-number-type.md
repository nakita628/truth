---
'schema-truth': patch
---

A node typed `['integer', 'number']` with a 64-bit format writes its default as a number, as the schema it is emitted as takes. Zod, Valibot and Effect wrote a bigint (`z.number().default(5n)`), which did not type-check.
