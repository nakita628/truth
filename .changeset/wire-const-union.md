---
'schema-truth': patch
---

On the string wire, a union of `const` members reads each text as the first member that takes it, so an earlier member can hide a later one: in `anyOf: [{ const: '1' }, { const: 1 }]` the text `"1"` reads as `'1'`, and `1` is never read. Zod, Valibot, ArkType and Effect now name each such member in a `// ⚠️` comment at the top of the generated file, as they do for an enum member a string member shadows (#292). In Valibot, a number or boolean member whose text an earlier member reads now also takes its own value, and a `default` on it is given as that value, so a missing parameter reads as `1` (or `true`), as in Zod and Effect, instead of the string (#409).
