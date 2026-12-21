---
'oas-truth': patch
---

Read a `$ref` to `#/components/schemas/constructor`, `toString` or `__proto__`, in a document that declares no schema of that name, as a reference to a missing schema. `components.schemas` was asked with `name in schemas`, which every object answers for the names it inherits, so `makeSchemasCode` declared `ConstructorSchema` as `z.any()` for a schema nobody wrote.
