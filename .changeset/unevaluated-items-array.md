---
'schema-truth': patch
---

Hold every element of an array without `items` to its `unevaluatedItems`, and take no element for `items: false`. The Zod, Valibot, Effect and TypeBox outputs read the element as `items` alone, so `[{}]` passed an array whose `unevaluatedItems` requires a `sku`, and `[1]` passed `items: false`. Beside `contains`, an element meets `contains` or `unevaluatedItems`. An `unevaluatedItems` beside a member that may evaluate an element is left unchecked in every target, as it was in all but ArkType, which held the elements that member evaluated too (#640).
