---
'schema-truth': patch
---

Effect wraps a default written in an `allOf` member of its own as it wraps one beside the `allOf`: the annotations, `x-brand` and code extensions beside the `allOf` are kept, the default is read for the type the members give (`'3'` on an integer is `3`), and one the members cannot take is dropped. `{ allOf: [{ type: 'integer' }, { default: '3' }] }` did not compile.
