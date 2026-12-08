---
'schema-truth': patch
---

Generation no longer takes time exponential in depth when a `default` sits on a node whose definitions name the next one more than once (`anyOf: [{ $ref: D1 }, { $ref: D1 }]`, eighteen deep, took seconds). Reading a default, finding its 64-bit format and reading how it arrives on the wire now go through each definition once.
