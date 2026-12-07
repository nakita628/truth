---
'schema-truth': patch
---

Effect: check an `allOf` member whose property a later member also declares, which the struct merge used to replace with the later member's field (`{ "b": 1 }` passed a `b: string` member).
