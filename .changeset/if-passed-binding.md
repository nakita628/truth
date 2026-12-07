---
'schema-truth': patch
---

- **Every target, `unevaluatedProperties` beside `if`:** the key check binds the `if` test to `$ifPassed` instead of `__ifPassed`, a name a `$defs` key or title could also produce as a schema identifier.
