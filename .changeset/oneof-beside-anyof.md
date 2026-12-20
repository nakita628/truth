---
'schema-truth': patch
---

Apply a `oneOf` and an `anyOf` written on one schema as two checks: the Zod, Valibot, Effect, TypeBox and ArkType outputs read the `oneOf` alone and dropped the `anyOf`, so `{ "email": "a" }` passed a contact that needs one way to reach it and a name (#643).
