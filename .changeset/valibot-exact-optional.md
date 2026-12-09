---
'schema-truth': minor
'oas-truth': minor
---

The Valibot output declares an optional property with `v.exactOptional()` instead of `v.optional()`, as the Zod output does with `.exactOptional()` and the Effect output with `Schema.optionalKey`. JSON has no `undefined`, so an optional property may be left out, not set to `undefined`:

- `{ age: undefined }` is refused where it used to pass, and the inferred type is `age?: number` instead of `age?: number | undefined`.
- An object whose properties are all optional is no longer written as `v.partial(v.object({ ... }))`, which wraps every entry in `v.optional()`; each property carries its own `v.exactOptional()`.

A property with a `default` keeps `v.optional(schema, default)`.
