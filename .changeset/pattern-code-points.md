---
'schema-truth': patch
---

Zod, Valibot, Effect, ArkType: a `pattern` with a `.`, a negated class, `\S`, `\W` or `\D` reads a character above U+FFFF, such as an emoji, as one character and not as two.
