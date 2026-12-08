---
'oas-truth': patch
---

The schemas builder writes one declaration for a component that carries its own `definitions` or `$defs`, and no longer reads a `$ref` inside an `x-` extension, an `example` or a `default` as a reference between components. Both used to give `export const AccountSchema=type _AccountSchema = …` or `export const NodeSchema=const ChildSchema = …`, which does not parse.
