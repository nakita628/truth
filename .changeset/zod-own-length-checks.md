---
'schema-truth': minor
---

Stop spreading a string to count its characters, which `typescript/no-misused-spread` reports in the generated code (#588). Zod output is `.min(n)` / `.max(n)` / `.length(n)` again: Zod counts code points there from 4.5 on, so the generated Zod code now needs `zod@>=4.5` to count `minLength` / `maxLength` as JSON Schema does, and `z.toJSONSchema` reads the bounds back. ArkType, Effect Schema and the checks of an `allOf` member count with `globalThis.Array.from(value).length`.
