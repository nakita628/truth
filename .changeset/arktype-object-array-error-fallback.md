---
'schema-truth': patch
---

ArkType: more `x-error-message` fallbacks and empty messages read as none (#350).

- On a typed object, `minProperties`, `maxProperties`, `patternProperties`, `propertyNames` and the extra-keys checks without a message of their own report `x-error-message`.
- An array's `x-error-message` describes a value that is not an array, and the unevaluated-items check reports it. An array's message (`x-items-message` or `x-error-message`) is no longer replaced by its OpenAPI `description`.
- An empty `x-properties-message` writes no `.describe("")`, and an empty `x-additionalProperties-message` or `x-unevaluatedProperties-message` adds no narrow of its own.
