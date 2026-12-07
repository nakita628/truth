---
'schema-truth': patch
---

A `format: binary` string reads `File` through `globalThis`, so a schema named `File` no longer shadows it (#356).

- ArkType checks it with `["instanceof",globalThis.File]` inside a scope.
- Effect emits `Schema.instanceOf(globalThis.File)`.
- Zod, Valibot and Effect declare it as `globalThis.File` instead of `string`, matching the schema that checks a file.
