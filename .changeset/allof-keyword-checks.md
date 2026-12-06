---
'schema-truth': patch
---

The checks a keyword-only `allOf` member emits (in Zod, Valibot, Effect and ArkType) now read values the way each generator's own string and number nodes do:

- `minLength` / `maxLength` count code points, so `{ allOf: [{ maxLength: 1 }] }` accepts `"😀"`.
- A fractional `multipleOf` reads past float error, so `0.3` is a multiple of `0.1`.
- `pattern` is built with `new RegExp(...)` when the check runs, so a pattern the engine rejects no longer breaks the whole module on load.
- `minimum` / `maximum` / `multipleOf` apply to a `bigint` value too (an int64 sibling) (#186).
