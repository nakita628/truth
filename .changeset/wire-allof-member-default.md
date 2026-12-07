---
'schema-truth': patch
---

On the string wire, Valibot now writes a `default` that sits in an `allOf` member of its own (`allOf: [{ type: 'integer' }, { default: 1 }]`) as its text (`v.optional(..., '1')`), as it writes a default beside the `allOf`. Before, it was written as the value, which the members' text reader refused, so a missing parameter failed with `Invalid type: Expected string but received 1` where Zod and Effect return `1`. A default on an enum member that no wire text reads as is still given as the member itself (#292) (#406).
