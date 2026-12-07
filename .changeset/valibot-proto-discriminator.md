---
'schema-truth': patch
---

A `oneOf` discriminated on `__proto__` now checks the discriminator as the input's own key.

- **Valibot:** such a `oneOf` no longer throws on every parse, whether its members are references or inline objects, and closed members accept their input. The discriminator is left out of the output, as Valibot's objects leave a `__proto__` property out.
- **ArkType:** referenced members are held to their own `__proto__` value. Before, the discriminator literal set the object's prototype instead, so it checked nothing.
- **Valibot `v.variant`:** a discriminator name with a quote now emits valid code.
