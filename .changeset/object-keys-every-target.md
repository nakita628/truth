---
'schema-truth': patch
---

An open object (`additionalProperties: true`) keeps its undeclared keys in Effect (`Schema.StructWithRest`) and ArkType (no more `"+": "delete"`), as in Zod and Valibot. TypeBox keeps the key keywords (`minProperties`, ...) of an open object with no `properties` instead of emitting `Type.Any()`. A node with no `type` that holds only object keywords (`{ required: ['b'] }` in a `then` or a `dependentSchemas` entry) is now an object check that applies when the value is an object, in Zod, Valibot, Effect, ArkType and TypeBox; it accepted any value before.
