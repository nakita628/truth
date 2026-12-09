---
'schema-truth': patch
---

Effect: an `allOf` of object members keeps what each member checks beside its fields. The merged struct carries a member's `minProperties`, `maxProperties`, `propertyNames`, `patternProperties`, `dependentRequired`, `dependentSchemas`, `if` / `then` / `else`, a `required` key no property declares, and `additionalProperties` / `unevaluatedProperties`, each under its own message, also when the merge is itself an `allOf` member and on the string wire. A key that several members declare, where one converts the value (an `int64`, a default, a wire parameter), is one field that holds every declaration: `minimum: 0` beside an `int64` now refuses `-1`.
