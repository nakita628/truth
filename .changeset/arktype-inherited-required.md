---
'schema-truth': patch
---

Document how ArkType reports a missing required property named like an `Object.prototype` member (`toString`, `valueOf`, ...): the object is refused for the inherited member's type, not as a missing key.
