---
'schema-truth': patch
---

A key that `additionalProperties` refuses beside `allOf` / `anyOf` / `oneOf` is reported at its path.

- Zod and Valibot: the key check sat in a union with "any value that is not an object", so a refused key came out as one "Invalid input" at the root, and `x-additionalProperties-message` never surfaced. The check now reports its own issues: the key's path, and `x-additionalProperties-message`, else the node's `x-error-message`, else the issue of the schema the value was held to. Valibot's issues for `patternProperties` and `unevaluatedProperties` beside a combinator carry the key's path too.
- Effect: the key filters for `additionalProperties`, `unevaluatedProperties` and `patternProperties` beside a combinator return the issue at the key's path instead of a failure at the node.
- Zod, Valibot and Effect: `unevaluatedProperties` and `patternProperties` beside a combinator fall back to the node's `x-error-message`.

The values these keywords hold are still checked, not decoded, in every target. The README lists it under the known limitations.
