---
'schema-truth': patch
---

Keep the `description` of a TypeBox property that references a schema, and what else documents it (`examples`, `deprecated`, `externalDocs`, `readOnly`, `writeOnly`), on a one-member `Type.Intersect`, as a `default` beside a `$ref` already is. A `$ref` with a `description`, and an `allOf` of one member with one, as OpenAPI 3.0 and `@typespec/openapi3` write a documented property of a referenced type, gave the referenced schema alone, so the property's documentation was dropped. The referenced schema stays as it is for its other users. An `x-allOf-message` beside the one member of an `allOf` is kept the same way (#639).
