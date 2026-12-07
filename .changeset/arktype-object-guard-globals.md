---
'schema-truth': patch
---

- **ArkType, `type: 'object'` beside untyped members:** a node typed `object` whose fields sit in untyped `allOf` / `anyOf` / `oneOf` members now refuses arrays and functions, as an object node does.
- **ArkType, shadowed globals:** the object-key checks the ArkType generator emits (`minProperties` / `maxProperties`, `dependentRequired` / `dependentSchemas`, `patternProperties`, additional and unevaluated keys) read `Object` and `Array` through `globalThis`, so a schema named `Object` or `Array` no longer shadows them there. Checks from shared helpers (`propertyNames`, and others) follow in #337.
