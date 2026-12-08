---
'schema-truth': patch
---

On the string wire, ArkType reads an `allOf` member that carries `x-coerce: false` as the number there, as Zod, Valibot and Effect do. Numeric members were merged into one reader of text whatever a member said, so `allOf: [{ type: 'integer', 'x-coerce': false }]` refused `20` and took `'20'`.
