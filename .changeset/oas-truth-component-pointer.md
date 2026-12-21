---
'oas-truth': patch
---

A `$ref` that points into a component (`#/components/schemas/Envelope/properties/Pet`) is read as the part it points at, in a schema component, an inline schema and a response or request body slot alike. Its last token was read as the component it spells: `Pet.detail` pointing at `Envelope`'s property `Pet` made `Pet` refer to itself (a lazy declaration, or `Type.Cyclic` in TypeBox, of `z.unknown()`), and a response wrote `EnvelopePropertiesPetSchema`, which nothing declares. A value beside the pointer applies with the part, as one beside a component's reference does. A pointer that names nothing, or that the part it points at holds again, is still read as any value. `makeSchemaVarName` gives `undefined` for such a pointer, as for any reference that names no component.
