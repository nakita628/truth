---
'schema-truth': minor
---

**Breaking (types only):** a keyword checked beside an `allOf`, `anyOf`, `oneOf` or `$ref` (`maximum`, `required`, `minItems`, a `not`, an `if`, …) no longer makes the inferred type `any` in Zod, Valibot and TypeBox. The check is a member of an intersection that says nothing of the value's type, and it was built on `any`, which TypeScript reads `T & any` as. Such a member is now typed `unknown`, and `T & unknown` is `T`: Valibot builds it on `v.unknown()`, TypeBox writes `Type.Unknown` or `Type.Unsafe<unknown>`, and Zod types it `as z.ZodType<unknown>`, since the issues it forwards from an inner schema do not type-check on `z.unknown()`. A member that gives the value a type, or holds code or a brand of its own, is left as it was. `{ allOf: [{ $ref: '#/components/schemas/Count' }], maximum: 5 }` now infers `number`. Code that relied on the `any` may no longer compile. The checks themselves do not change.
