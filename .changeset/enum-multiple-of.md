---
'schema-truth': patch
---

Drop the `enum` and `const` values that `multipleOf` rejects, so `{ "type": "integer", "enum": [1, 2, 3, 4], "multipleOf": 2 }` takes only `2` and `4`, and a `const` that is not a multiple takes no value.
