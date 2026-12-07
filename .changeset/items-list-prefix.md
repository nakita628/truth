---
'schema-truth': minor
---

- **Zod, Valibot, Effect and TypeBox, draft 2019-09 `items` list:** an `items` list is now read position by position, as `prefixItems` is in 2020-12 and as ArkType reads it since #295, with `additionalItems` holding the elements after it. `{ items: [{ type: 'string' }, { type: 'integer' }] }` was emitted as an array of strings, which rejected `['a', 1]` and accepted `['a', 'b']`; it is now a tuple. Array defaults are read by the same positions, so a default such as `['a', 1]` is kept.
