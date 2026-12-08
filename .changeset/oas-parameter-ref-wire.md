---
'oas-truth': patch
---

A parameter whose schema refers to a component is read from wire text as the same schema written inline is. `{ $ref: '#/components/schemas/Count' }` with `Count: { type: 'integer' }` was the component's own declaration (`CountSchema`), which is emitted for a JSON value, so `?count=5` was checked as the text `"5"` against an integer and refused. The component's schema is now read in the parameter's place. A reference to a string or string enum, a recursive reference and a schema holding a `discriminator` stay references.

The TypeBox import line of a parameters filenames `Codec` when the code calls it.
