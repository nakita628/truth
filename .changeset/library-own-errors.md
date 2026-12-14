---
'schema-truth': patch
---

Report each library's own error where the generator wrote a sentence. ArkType bounds, divisors and array lengths checked in a narrow fail with ArkType's `min` / `max` / `divisor` / `minLength` / `maxLength` / `exactLength` errors, and a check ArkType has no error for (`contains`, `x-startsWith`, a 64-bit range) is a bare predicate. A key `unevaluatedProperties` refuses is Valibot's `Invalid key: Expected never but received "k"` and Effect Schema's unexpected-key issue. A message the schema gives (`x-*-message`) is reported as before.
