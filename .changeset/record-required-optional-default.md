---
'schema-truth': patch
---

TypeBox: an object with an `additionalProperties` schema and no `properties` now holds its `required` keys; `Type.Record` alone ignored them. Effect: a property stays optional (`Schema.optionalKey`) when the default is inside it, for example on a `oneOf` member, rather than on the property itself.
