---
'schema-truth': patch
---

ArkType: messages a closed object or a description used to hide (#361).

- A closed object (`additionalProperties: false`) with `x-additionalProperties-message`, or `x-error-message` alone, refuses its extra keys in the narrow that carries the message, instead of ArkType's own `"+": "reject"`, which reported its default message first.
- A plain object's `x-properties-message` is no longer replaced by its OpenAPI `description`, and it now describes an object with no `properties` too.
