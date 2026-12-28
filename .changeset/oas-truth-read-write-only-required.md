---
'oas-truth': minor
---

A required property marked `readOnly` may be left out of a request, and one marked `writeOnly` out of a response. Both were required in both, so a create or an update without the `id` the server gives was refused, and so was a response without a write-only field ([#823](https://github.com/nakita628/truth/issues/823)). A property that is sent anyway is still checked.

`makeSchemaDeclarations` and `makeSchemasCode` keep the declaration of each component and add one for each direction that reads it otherwise, `PetRequestSchema` and `PetResponseSchema`, with the types `PetRequest` and `PetResponse`. Request bodies, parameters, responses, callbacks and path items name them, and write an inline schema for its direction. A document without such a property gives the same code as before.

`directionSchema(schema, 'request' | 'response', components.schemas)` is new. A host that calls `toExpression` itself passes a schema through it first. **Breaking** for a host that imports the schemas by the names of `makeSchemaIdentifiers`: what `makeSchemaReplacements` gives for a request or a response may name one of the new declarations, so the names to import are the `varName`s of `makeSchemaDeclarations`.
