---
'schema-truth': patch
---

A number `default` of a union that mixes a 64-bit member with other kinds is written as the bigint of the member it is for, in Zod, Valibot and Effect. `anyOf: [{ const: '1' }, { const: 1, format: 'int64' }], default: 1` was `.default(1)` in Zod and `Effect.succeed(1)` on Effect's decoded side, a number the union never gives (and one Zod's types refuse); it is now `1n`. On the string wire, Valibot lets such a member take the bigint when an earlier member reads the default's text as another value.
