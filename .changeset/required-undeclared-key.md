---
'schema-truth': patch
---

A key that only an `allOf` member asks for, in a `required` or a `dependentRequired`, stays in the parsed object beside an `int64` property. Since 0.27.16 Zod, Valibot and Effect left it out, so `{"code":"abc"}` was accepted and given back as `{}`. TypeBox refused it.
