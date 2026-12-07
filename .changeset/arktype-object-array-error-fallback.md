---
'schema-truth': patch
---

ArkType: more `x-error-message` fallbacks and empty messages read as none (#350).

- On a typed object, `minProperties`, `maxProperties`, `patternProperties` and `propertyNames` without a message of their own report `x-error-message`, as do the extra-keys checks the generator emits as narrows (beside `patternProperties`, or for `unevaluatedProperties` and an `additionalProperties` schema).
- A non-nullable array's `x-error-message` describes a value that is not an array, and the unevaluated-items check reports it. A tuple's `x-prefixItems-message` stays ahead of that fallback, and an array's message (`x-items-message`, `x-prefixItems-message` or `x-error-message`) is no longer replaced by its OpenAPI `description`.
- An empty `x-properties-message` writes no `.describe("")`, and an empty `x-additionalProperties-message` or `x-unevaluatedProperties-message` adds no narrow of its own.
