---
'oas-truth': patch
---

Valibot: the input type of a recursive component spells an `integer` with `format: int64`, `uint64` or `bigint` as `bigint | number | string`, which is what the schema reads a bigint from. The annotated declaration of such a component now type-checks.
