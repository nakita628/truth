---
'oas-truth': patch
---

`parseOpenAPI` resolves a `$ref` that names no component. A pointer into `paths`, which a bundler writes where an external fragment is used twice, is replaced by the schema it names, and a schema pointed at inside a component schema (`#/components/schemas/Account/definitions/status`) is declared as a component of its own (`AccountStatus`). Such a pointer used to reach the code builders, which wrote it as an identifier nothing declares (`Paths1petsPostRequestBodyContentApplication1jsonSchema`).
