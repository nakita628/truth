---
'schema-truth': patch
---

Effect writes an array or object default with bigint literals wherever a 64-bit or `format: bigint` integer holds one of its values, as Zod and Valibot do. The value was written as JSON, so a default such as `[8]` on `format: bigint` items did not type-check.
