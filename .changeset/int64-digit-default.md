---
'schema-truth': patch
---

- **Zod, Valibot and Effect, 64-bit digit-string defaults:** a `default` written as digits for an `int64`, `uint64` or `bigint` integer past 2^53 is now written from its canonical digits (`9223372036854775807n`), not read through a number first, which rounded it to `9223372036854775808n`. This holds beside a `$ref`, behind an `allOf` and in a union of 64-bit integers (the nullable `anyOf` of OpenAPI 3.1 included). A digit string outside the format's range is dropped, and so is one that a union of a 64-bit and a narrower integer cannot spell. Zod and Valibot also write it this way in array elements and object fields. A string member or an `enum` that keeps the text still writes it as text, a node that is a `number` too reads it as a number as before, and TypeBox keeps reading it as a number, since `Type.Integer` holds one.
