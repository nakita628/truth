---
'schema-truth': patch
---

Read a name every object inherits (`constructor`, `toString`, `__proto__`) as a name no table and no document holds. A table and `$defs` were read with `table[name]`, which answers such a name with the inherited member:

- A string `format`, a `\p{...}` property name in a `pattern` and an `x-emailPattern` named like one: Zod threw `format.replace is not a function`, Valibot and Effect wrote the source text of a built-in function into the schema, and TypeBox wrote `format:undefined`. An integer `format: constructor` wrote a range of `undefined` with Valibot, Effect and ArkType. Each generates what an unknown name generates now.
- A `$ref` to `#/$defs/constructor` in a document that holds no such definition declared a schema of that name as `z.any()`, with Zod, Valibot, Effect, TypeBox and ArkType. It is left as a reference to any other missing definition is.
- A document titled `__proto__` that holds `$defs` lost its own schema: the root was written as `z.any()`. It is written as it reads.

No other schema generates different code.
