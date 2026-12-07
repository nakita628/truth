---
'schema-truth': patch
---

Zod and Valibot write an array default whose items are 64-bit integers with bigint literals (`[4n]`), instead of numbers that failed the type check. A default with a fractional element, which no bigint spells, is dropped.
