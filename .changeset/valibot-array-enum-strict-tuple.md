---
'schema-truth': patch
---

Emit `v.strictTuple` for each member of a Valibot array enum, so `[1, 2]` is no longer parsed as an earlier `[1]` member and an array with extra elements is rejected.
