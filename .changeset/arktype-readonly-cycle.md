---
'schema-truth': patch
---

ArkType with the `readonly` option no longer throws `RangeError: Maximum call stack size exceeded` on a document whose definition reaches itself. Such a definition is left mutable; the others are readonly as before.
