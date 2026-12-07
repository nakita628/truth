---
'schema-truth': patch
---

On the string wire, Valibot now spells a `default` beside a `$ref`, an `allOf`, an `anyOf` / `oneOf` or an array as what the node holds reads: the definition, the members (in a union, the member the default is meant for) or the items. It is written as its text only when they read text and none takes the value. So `{ $ref: '#/$defs/Count', default: 1 }` with `Count: { type: 'integer', 'x-coerce': false }` now gets `1`, and `{ type: 'array', items: { type: 'integer' }, 'x-coerce': false, default: [1] }` gets `['1']`. Before, the `x-coerce` of the node itself decided, so the reader refused the default and a missing parameter failed. A `$ref` to a definition the generator is not given keeps the value, as a default in an `allOf` member of its own does (#415).
