---
'schema-truth': patch
---

On the string wire, Valibot now writes a `default` that sits in an `allOf` member of its own (`allOf: [{ type: 'integer' }, { default: 1 }]`) as its text (`v.optional(..., '1')`), documented as the value, as it writes a default beside the `allOf`. Before, it was written as the value, which the members' text reader refused, so a missing parameter failed with `Invalid type: Expected string but received 1` where Zod and Effect return `1`. The default stays the value when a member reads values (`x-coerce: false`, also on an array's items), when no member reads text (a keyword-only check, a typeless or unknown `$ref`), and when it is an enum member that no wire text reads as (#292) (#406).
