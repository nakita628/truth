---
'schema-truth': patch
---

Zod, Valibot, Effect, TypeBox, ArkType: on a schema with no `type`, the keywords of a list, a string or a number are checked beside those of an object, such as `items` beside `required`. They were left out.
