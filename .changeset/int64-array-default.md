---
'schema-truth': patch
---

Zod and Valibot write a default that holds 64-bit integers with bigint literals: an array's items (`[4n]`), an object's fields, nested elements of a recursive schema, and values reached through a `$ref`, an `allOf` or a union such as OpenAPI 3.1's nullable `anyOf`. Before, they were written as numbers, which failed the type check. Zod's `x-prefault` and `x-catch` values get bigint literals too. A default with a fractional element, which no bigint spells, is dropped.
