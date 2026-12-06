---
'schema-truth': patch
---

A `__proto__` key is written as a computed key (`["__proto__"]:`) wherever schema-truth writes an object literal in value position: object defaults (Zod `.default` / `.prefault` / `.catch`, Valibot, Effect and TypeBox), property maps in every generator, and TypeBox `dependentRequired` / `patternProperties`. Conforming an object default keeps a declared `__proto__` key. So a default keeps the key as an own property, and Valibot, ArkType, Effect and TypeBox check a property named `__proto__`.
