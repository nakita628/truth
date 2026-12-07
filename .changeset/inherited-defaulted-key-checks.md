---
'schema-truth': patch
---

Under `unevaluatedProperties: false`, an `if` that requires a defaulted key now leaves its branch keys unevaluated, as an `if` that declares that key already did, so it no longer accepts a payload JSON Schema refuses.
