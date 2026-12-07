---
'schema-truth': patch
---

Effect: keep an optional property optional when only a field inside it has a `default` (an `allOf` member's field, for example), instead of making the property required.
