---
'schema-truth': patch
---

- **Zod, Valibot and Effect, 64-bit digit-string defaults:** a `default` written as digits for an `int64`, `uint64` or `bigint` integer past 2^53 is now written from its canonical digits (`9223372036854775807n`), not read through a number first, which rounded it to `9223372036854775808n`. This holds beside a `$ref`, behind an `allOf` and in a union (the nullable `anyOf` of OpenAPI 3.1 included), where the digits are written in the format of the member that reads them: `oneOf: [int64, uint64]` takes a value only `uint64` holds, and a narrower integer member beside an `int64` no longer rounds it. A digit string outside the format's range is dropped. Zod and Valibot also write it this way in array elements and object fields. A string member or an `enum` that keeps the text still writes it as text, a node that is a `number` too reads it as a number as before, and TypeBox keeps reading it as a number, since `Type.Integer` holds one.
