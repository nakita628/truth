---
'schema-truth': patch
---

Zod and Valibot read an object with a property named like an `Object.prototype` member (`constructor`, `toString`, `valueOf`) from a null-prototype copy of its own keys, so an optional one no longer refuses `{}` by reading the inherited member. Valibot also leaves a declared `__proto__` out of that copy, so a closed object no longer refuses `{"__proto__": ...}` as an extra key.
