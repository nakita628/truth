---
'schema-truth': minor
---

Zod and Valibot: `propertyNames`, `patternProperties`, `minProperties` / `maxProperties` and the `unevaluatedProperties` / closed key checks now read the raw input ahead of the object, so the keys the object strips (`__proto__` in Zod; `__proto__`, `constructor`, `prototype` in Valibot) are counted. A schema with one of these keywords now infers its input type as `unknown`; its output type is unchanged.
