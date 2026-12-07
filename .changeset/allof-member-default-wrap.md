---
'schema-truth': patch
---

Valibot now wraps a `default` that sits in an `allOf` member of its own (`allOf: [{ type: 'integer' }, { default: 1 }]`) the way it wraps one beside the `allOf`. The keywords beside the `allOf` (`description`, `x-brand`, `x-fallback`, code extensions) are kept, and the default is read against the node: the text `'3'` for an integer is `3`, a 64-bit integer's is a bigint, and one the node can't take is dropped, so the property stays optional. On the string wire the text `null` is read ahead of a nullable `allOf`, and the input side is documented. Before, Valibot built that `v.optional(...)` on its own and left all of this out, so a missing property with the default `'3'` failed with `Expected number but received "3"` (#412).
