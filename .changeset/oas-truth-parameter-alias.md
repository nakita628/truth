---
'oas-truth': minor
---

Type an entry of `components.parameters` as `Parameter | Reference`, as OpenAPI 3.1 does, and add `resolveParameter(parameter, document)`, which follows a parameter's references inside the document to the Parameter Object they name. A parameter alias with a description of its own (`Alias: { $ref: '#/components/parameters/Limit', description: 'Page size' }`) is kept as written in the bundle. It has no `name` or `in`, so hosts that looked the parameter up once dropped it, and the route checked no `limit`. The resolver never throws: a reference that names nothing, one that names no Parameter Object and one that leads back to itself come back as `{ ok: false, error }`. `makeParametersDeclarations` now declares such an alias as the parameter it names, under its own name (#642).

The type change breaks code that reads an entry without narrowing out the `Reference`, so this is a `minor` while the version is 0.x.
