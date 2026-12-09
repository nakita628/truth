---
'schema-truth': patch
---

- ArkType: a keyword-only `allOf` member beside a 64-bit member read through a `$ref` checks the decoded value. `allOf: [{ $ref: '#/$defs/Id' }, { minimum: 5 }]` with an `int64` `Id` used to take the digits `"3"` and give `3n`, while the number `3` was refused.
- Zod: `minLength` / `maxLength` on a string node count characters (code points), as JSON Schema defines them and as the other targets and Zod's own keyword-only members already do. `maxLength: 1` now takes `"😀"`. `.min(1)`, `.min(0)`, `.max(0)` and `.length(0)` are kept, since both counts agree there; any other bound is a `.check()` that raises the same `too_small` / `too_big` issue Zod's check does.
