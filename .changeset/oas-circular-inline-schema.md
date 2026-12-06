---
'oas-truth': patch
---

Throw a clear error naming the slot and the pointer when a schema refers back to itself as an object (a dereferenced document's `s.properties.self = s`), instead of overflowing the stack.
