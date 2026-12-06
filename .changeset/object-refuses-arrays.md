---
'schema-truth': patch
---

ArkType: an object schema with no required key now refuses arrays and functions, as Zod and Effect do. An object with a required key already refused them.
