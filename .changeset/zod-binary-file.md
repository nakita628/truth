---
'schema-truth': patch
---

Zod: a `format: binary` string is `z.file()` alone. `minLength` / `maxLength`, `pattern`, the transforms (`x-trim`, ...) and `x-startsWith` / `x-endsWith` / `x-includes` beside it are left out, as in Valibot, Effect and ArkType. They used to be chained on the file: `.startsWith()` and `.regex()` do not exist on `z.file()`, a length check threw on a `File`, and a `.trim()` pipe refused every file.
