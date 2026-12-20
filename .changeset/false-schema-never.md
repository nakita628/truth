---
'schema-truth': patch
---

Refuse every value for the boolean schema `false`: a property, combinator member or definition that is `false` is emitted as the library's never (`z.never()`, `v.never()`, `Schema.Never`, `Type.Never()`, ArkType `never`, Ajv `false`) instead of any value, and a `false` `if`, `then`, `else` or `contains` is checked instead of dropped. A definition that is a boolean is now declared, so a `$ref` to it resolves. Yup, which has no such schema, keeps `yup.mixed()`.
