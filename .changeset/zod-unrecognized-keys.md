---
'schema-truth': patch
---

Zod: a key that `unevaluatedProperties: false` beside an `allOf`, `anyOf` or `oneOf` refuses is reported as `unrecognized_keys` with its `keys`, in the locale Zod is set to. It was a `custom` issue with an English sentence.
