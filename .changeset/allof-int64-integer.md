---
'schema-truth': patch
---

An `allOf` of a 64-bit integer and a plain `integer` member, such as `allOf: [{ $ref: '#/components/schemas/Int64' }, { type: 'integer', minimum: 0 }]`, reads one bigint and checks the second member's keywords on it. Zod, Valibot, Effect and ArkType emitted a bigint schema intersected with a number schema, which no value meets. A keyword-only member beside a `$ref` to a 64-bit integer is checked on the bigint too in Zod and Valibot, where the intersection could not merge the two values.
