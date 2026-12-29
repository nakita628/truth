---
'schema-truth': minor
---

**Breaking (types only):** a keyword checked beside an `allOf`, `anyOf`, `oneOf` or `$ref` (`maximum`, `required`, `minItems`, an `if`, …) no longer makes the inferred type `any` in Zod, Valibot and TypeBox. The check is a member of an intersection, and it was built on `any`, which TypeScript reads `T & any` as. Valibot builds it on `v.unknown()` and TypeBox types it `unknown`, so `T & unknown` is `T`. Zod types it `as z.ZodType<unknown>`: the issues it forwards from an inner schema do not type-check on `z.unknown()`. `{ allOf: [{ $ref: '#/components/schemas/Count' }], maximum: 5 }` now infers `number`. Code that relied on the `any` may no longer compile. The checks themselves do not change.
