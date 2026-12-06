---
'schema-truth': patch
---

A `__proto__` key is written as a computed key (`["__proto__"]:`) in the emitted object literals: object defaults (Zod `.default` / `.prefault` / `.catch`, Valibot, Effect and TypeBox), property maps, object `enum` members, Zod, Effect and TypeBox discriminator branches, and TypeBox `dependentRequired` / `patternProperties`. Conforming an object default keeps a declared `__proto__` key. So ArkType, Effect and TypeBox check a property named `__proto__` as an own property.

Valibot, Zod, Yup and Ajv do not check such a property, even when it is required. Valibot leaves it out of the object, which before threw on every input, because `v.object` would let the input set the output's prototype. Zod skips a declared `__proto__`, and Yup and Ajv read the inherited `Object.prototype`. A Zod object `enum` member or discriminator branch on `__proto__` therefore does not narrow. How these libraries should check it is an open question (#248).
