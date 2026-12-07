---
'schema-truth': patch
---

- **Zod, Valibot and Effect, 64-bit digit-string defaults:** a `default` written as digits for an `int64`, `uint64` or `bigint` integer past 2^53 is now written from the digits (`9223372036854775807n`), not read through a number first, which rounded it to `9223372036854775808n`. A digit string outside the format's range is dropped. This applies to a scalar default and to array elements and object fields. TypeBox keeps reading it as a number, since `Type.Integer` holds one.
