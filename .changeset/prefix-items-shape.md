---
'schema-truth': patch
---

Zod, Valibot, Effect and TypeBox read `prefixItems` as JSON Schema 2020-12 does, as ArkType already did. A position `minItems` does not reach may be left out, the elements after the prefix meet `items` (or `unevaluatedItems`) and are open without it, and `minItems` / `maxItems` are checked. `{ prefixItems: [string, integer] }` used to be a closed tuple of exactly two elements that dropped an `items` schema beside it; write `minItems: 2` and `items: false` for that tuple.
