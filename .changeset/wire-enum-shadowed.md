---
'schema-truth': patch
---

On the string wire, an enum member whose text a string member spells (`1` in `enum: ['1', 1, 2]`) is never read from the wire, since the text `"1"` reads as the string. Zod, Valibot, ArkType and Effect now name each such member in a `// ⚠️` comment at the top of the generated file. In Valibot, a `default` on such a member, beside the enum, beside a `$ref` to it or on an `allOf`, `anyOf` or `oneOf` holding it, is given as the member itself (`v.optional(..., 1)`), so a missing parameter reads as `1`, as in Zod and Effect, not as the string `'1'` (#292).
