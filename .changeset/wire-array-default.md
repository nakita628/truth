---
'schema-truth': patch
---

On the string wire, Valibot now writes an element of an array `default` as the member itself when no wire text reads back as it (#422): an enum member a string member spells (#292), or a union member whose text an earlier member reads first (#409, #423). The item reader already takes such a member as it is, so `{ type: 'array', items: { anyOf: [{ const: '1' }, { const: 1 }] }, default: [1] }` reads a missing parameter as `[1]`, as Zod and Effect do, instead of `['1']`. The other elements are still written as their text, in a tuple by the position they land on.
