---
'schema-truth': patch
---

ArkType: check an optional property named like an `Object.prototype` member (`toString`, `valueOf`) only when it is an own key, so an object without it is no longer refused through the inherited member. Such a key is typed `unknown`, and a refusal names the key.
