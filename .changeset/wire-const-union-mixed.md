---
'schema-truth': patch
---

On the string wire, schema-truth now works out which member of a union each text reaches when the union holds other members beside its `const`s (#423): a `type: 'boolean'` member reads the stringbool spellings, a `type: 'integer'` or `type: 'number'` member every text of its kind, a `type: 'string'` member every text, and a nested union what its members read, in their order. So `anyOf: [{ const: '1' }, { const: 1 }, { type: 'boolean' }]` or `anyOf: [{ type: 'boolean' }, { const: 1 }]` now gets the `// ⚠️ union member 1 is never read from the wire` comment in Zod, Valibot, ArkType and Effect. In Valibot, a member that reads a number or boolean from a text an earlier member takes first now also takes that value, and a `default` on it is given as the value, as in Zod and Effect: `anyOf: [{ const: '1' }, { type: 'integer' }], default: 1` reads a missing parameter as `1` instead of `'1'`.
