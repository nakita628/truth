---
'schema-truth': patch
---

- **ArkType, `type: 'object'` beside untyped members:** a node typed `object` whose fields sit in untyped `allOf` / `anyOf` / `oneOf` members now refuses arrays and functions, as an object node does.
- **ArkType, shadowed globals:** generated checks read `Object` and `Array` through `globalThis`, so a schema named `Object` or `Array` no longer shadows the global its own checks call.
