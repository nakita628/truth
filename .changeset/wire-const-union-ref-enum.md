---
'schema-truth': patch
---

On the string wire, a union member written as a `$ref` to a `const`, or as a one-value `enum` with no `null`, now reads as that `const` when schema-truth works out which member each text reaches (#421). So `anyOf: [{ $ref: '#/$defs/One' }, { const: 1 }]` with `One: { const: '1' }`, or `anyOf: [{ enum: ['1'] }, { const: 1 }]`, now gets the `// ⚠️ union member 1 is never read from the wire` comment in Zod, Valibot, ArkType and Effect, as a union of inline `const`s does (#409). In Valibot, the member `1` also takes its own value there, and a `default: 1` on such a union is given as `1`, as in Zod and Effect, instead of the text `"1"`, which read as `'1'`.
