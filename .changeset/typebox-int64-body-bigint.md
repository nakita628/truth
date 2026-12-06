---
'schema-truth': minor
---

TypeBox: an `int64` / `uint64` body field is now a `Codec` that reads a bigint, a safe-integer number or a digit string and decodes it to a bigint, as the wire and the other generators do, instead of a `Type.Integer` number. Its static (decoded) type changes from `number` to `bigint`.
