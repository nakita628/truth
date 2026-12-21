---
'oas-truth': minor
---

Generate a schema that refers back to itself as an object. A builder handed one threw `the schema refers back to itself as an object` (#244). Three cases overflowed the stack instead: a header in a document whose `components.schemas` holds such a schema, a parameter with such a schema, and a path item. A document read with swagger-parser's `dereference` holds a recursion that way; `parseOpenAPI` bundles, and what it returns generates the code it did.

- A value that leads back to itself and that `components.schemas` names is written as the reference to it (`{ $ref: '#/components/schemas/Node' }`), so the document generates what its bundled form generates.
- Any other value that leads back to itself is written once, and is left open (`{}`) where it is reached again.

No builder throws now. `SchemaReplacementsOptions.label`, which named the slot in that error, is deprecated: nothing reads it.
