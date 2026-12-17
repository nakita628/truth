---
'schema-truth': patch
---

A `type` (other than `object`) with its keywords beside a `oneOf` or an `anyOf` applies together with the union in the Zod, Valibot, Effect, TypeBox and ArkType outputs. Only the union was read, so `{ type: 'array', minItems: 1, items: { required: ['sku'] }, anyOf: [{ maxItems: 1 }, { minItems: 3 }] }` took `[]` and `[{}]` (#622). The two are read as the members of an `allOf`, unless the type only repeats what every member says, and a `default` is kept only when both members take it as it is. Effect also reports the message of a member it checks on another member's value. On the string wire such a node is still read as its union.
