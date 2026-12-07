---
'schema-truth': patch
---

ArkType: closed objects and untyped object messages (#369).

- A closed object (`additionalProperties: false`) whose `required` names a key `properties` does not declare refuses that key as an extra key, as JSON Schema does, with or without a message. `"+": "reject"` used to take it as declared and accept it.
- An untyped node whose keywords read an object's keys reports its `x-properties-message`, ahead of its OpenAPI `description`.
