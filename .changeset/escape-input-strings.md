---
'schema-truth': patch
---

Keep a string of the input inside its string literal in the generated code. In an `enum`, a
discriminator name or an `x-brand`, a quote, a line break or a backslash at the end closed the
literal early, and the rest of the string was read as code. A `pattern` with a class that is never
closed did the same, and is written as `new globalThis.RegExp(...)`, which reports the mistake. An
`x-uuidVersion` other than `v1` to `v8` is left out.

TypeBox: a definition that is the boolean schema `false` is declared as `Type.Never()` in a document
with a cycle. It was left out, with its name in a comment that a line break in the name ended.
