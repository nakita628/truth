---
'schema-truth': patch
---

ArkType: an object schema now refuses arrays and functions, as Zod and Effect do, unless a required key rules them out already (one arrays and functions neither own nor inherit).
