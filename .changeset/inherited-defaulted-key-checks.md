---
'schema-truth': patch
---

ArkType reports a missing required key named like an `Object.prototype` member (`toString`, `__proto__`) as missing, instead of checking the inherited member against its type. As with the optional case, the key is typed `unknown` and checked in a narrow. Under `unevaluatedProperties: false`, an `if` that requires a defaulted key now leaves its branch keys unevaluated, as an `if` that declares that key already did, so it no longer accepts a payload JSON Schema refuses.
