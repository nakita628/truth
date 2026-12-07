---
'schema-truth': patch
---

Valibot: a `oneOf` discriminated on `__proto__` no longer throws on every parse. The discriminator is checked as the input's own key before the member, instead of a `__proto__:` entry that set the entries object's prototype.
