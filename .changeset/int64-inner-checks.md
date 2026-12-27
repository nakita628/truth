---
'schema-truth': patch
---

Zod, Valibot, Effect, ArkType: a `not`, an `if`, a `contains` and a dependent schema compare an `int64` (`uint64`, `bigint`) as the bigint it is read into. A schema in them that compares numbers, such as `"not": { "maximum": 2 }`, refused every value or none.
