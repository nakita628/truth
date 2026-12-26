---
'schema-truth': patch
---

Generate ArkType modules that type-check and load when a `not` or an `if` holds a `$ref`. TypeScript reported that `$` "implicitly has type 'any'" for such a `not`, and beside `nullable`, a quoted `const` or a longer `enum` either keyword threw `Cannot access '$' before initialization` on import. A list or an object with `x-brand` or `x-readonly` type-checks beside either keyword as well.
