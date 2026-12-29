---
'schema-truth': minor
'oas-truth': minor
---

Type the input of a parameter read with a JSON `contentType` as the value of its schema instead of `unknown`, in Zod, Valibot, ArkType and Effect, so a contract client types the parameter (`{ q?: string }`) and its transport sends the value as JSON text. What the schema accepts does not change. A Zod schema that refers to the one being declared, and an ArkType schema written in a `scope`, keep `unknown`.
