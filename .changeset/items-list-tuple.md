---
'schema-truth': patch
---

A draft 2019-09 `items` list is read position by position in every target, with `additionalItems` holding the elements after it, as `prefixItems` and `items` are in 2020-12. Zod, Valibot, Effect and TypeBox read the list as an array of its first schema, so `{ items: [string, integer] }` refused `['a', 1]`; a default such as `['a', 1]` is kept too.
