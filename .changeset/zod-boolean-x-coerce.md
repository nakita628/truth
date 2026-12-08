---
'schema-truth': patch
---

On the string wire, Zod reads a `type: 'boolean'` node with `x-coerce: false` as the value there (`z.boolean()`), as its number and integer branches do and as Valibot, Effect and ArkType read it. It emitted `z.stringbool()`, so the text `"true"` was read as `true`.
