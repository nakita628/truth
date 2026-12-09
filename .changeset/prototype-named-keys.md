---
'schema-truth': patch
---

Zod and Valibot: keys named like `Object.prototype` members are read as the keys the value sent.

- An optional property named `constructor`, `toString`, `valueOf` (or another `Object.prototype` member) no longer refuses an object that leaves it out, and a required one that is missing is refused as missing. The object stays a `z.object()` / `v.object()`.
- `required`, `dependentRequired` and `dependentSchemas` test such a key as an own key, so a dependency on `constructor` applies only when the value sent it. In Valibot a key they wait on that the object would drop (`constructor`, `prototype`) is declared, so it is kept in the output.
- `__proto__` is not read by either library's objects, so it is neither required nor waited on, and Valibot's declared types leave it out. A Valibot `oneOf` with a discriminator named `__proto__` loads and tells its members apart by their shapes; it used to throw on every parse.
