---
'schema-truth': patch
---

Read an array default under a draft-04 `items` list by the list's first schema, as Zod, Valibot, Effect and ArkType emit it, so `default: ['4']` beside `items: [{ type: 'integer' }]` becomes `[4]` instead of a default the emitted array rejects.
