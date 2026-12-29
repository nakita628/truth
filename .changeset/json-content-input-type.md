---
'schema-truth': minor
'oas-truth': minor
---

Type the input of a parameter read with a JSON `contentType` as the value of its schema instead of `unknown`, in Zod, Valibot, ArkType and Effect, so a contract client types the parameter (`{ q?: string }`). What the schema accepts does not change. An ArkType schema written in a `scope` keeps `unknown`.
