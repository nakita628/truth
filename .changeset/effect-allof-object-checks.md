---
'schema-truth': patch
---

Effect: keep the checks an `allOf` member carries beside its fields (`minProperties`, `maxProperties`, `propertyNames`, `dependentRequired`, `dependentSchemas`, `patternProperties`, `if` / `then` / `else`, `not`) when the members' structs merge.
