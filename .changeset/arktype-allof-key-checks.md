---
'schema-truth': patch
---

ArkType: a key check beside an `allOf` that runs in a narrow now names the key it refuses (`zz must be removed`) instead of reporting an anonymous predicate. Evaluated patterns that refer back to a numbered group or name one are checked one by one, so joining them no longer renumbers their groups or repeats a group name.
