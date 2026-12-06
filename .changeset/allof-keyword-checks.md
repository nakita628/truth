---
'schema-truth': patch
---

The checks a keyword-only `allOf` member emits (in Zod, Valibot, Effect and ArkType) now read values as JSON Schema does:

- `minLength` / `maxLength` count code points, so `{ allOf: [{ maxLength: 1 }] }` accepts `"😀"`.
- A fractional `multipleOf` reads past float error, so `0.3` is a multiple of `0.1`, as Zod's and Effect's own number nodes read it (Valibot's and ArkType's typed number nodes still use a plain `%`, tracked separately). A bigint is read exactly against any step, and a negative step has the multiples of its absolute value.
- `pattern` is built with `new RegExp(...)` when the check runs, so a pattern the engine rejects no longer breaks the whole module on load.
- `minimum` / `maximum` / `multipleOf` apply to a `bigint` value too (an int64 sibling) (#186).
