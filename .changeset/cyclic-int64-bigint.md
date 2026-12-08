---
'oas-truth': patch
---

The helper type of a recursive component spells an `integer` with `format: int64`, `uint64` or `bigint` as `bigint`, which is what the Zod and Effect schemas decode it to. It was `number`, so the annotated declaration did not type-check (`TS2322`).
