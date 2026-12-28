---
'schema-truth': patch
---

TypeBox: a parameter schema that no value matches (`{ not: {} }`) no longer carries the comment that its `not` is not enforced. It is written as `Type.Never()`, which refuses every value.
