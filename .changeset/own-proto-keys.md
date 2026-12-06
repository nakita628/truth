---
'schema-truth': patch
---

A `__proto__` key is written as a computed key (`["__proto__"]:`) in the emitted object literals: object defaults (Zod `.default` / `.prefault` / `.catch`, Valibot, Effect and TypeBox), property maps, object `enum` members, discriminator branches, and TypeBox `dependentRequired` / `patternProperties`. Conforming an object default keeps a declared `__proto__` key. So ArkType, Effect and TypeBox check a property named `__proto__` as an own property. Valibot leaves such a property out, since `v.object` would let the input set the output's prototype.
