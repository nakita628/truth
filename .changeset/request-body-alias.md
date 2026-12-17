---
'oas-truth': minor
---

Type an entry of `components.requestBodies` as `RequestBody | Reference`, as OpenAPI defines it, and add `resolveRequestBody(requestBody, document)`, which follows a request body's references to the Request Body Object they name. A described alias (`Alias: { $ref: '#/components/requestBodies/NewPet', description: 'For creation' }`) was typed as a body with no `$ref`, so a host that looked for `content` on it, or followed one reference, emitted a route that checked no body (#620). The resolver reads any reference inside the document, a bundled `#/paths/...` one too, gives the description of the nearest reference, and returns `{ ok: false, error }` for a reference that names nothing, names no Request Body Object or leads back to itself. Code that reads `components.requestBodies` entries now narrows out the `Reference` first.
