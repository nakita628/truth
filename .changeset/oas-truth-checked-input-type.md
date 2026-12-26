---
'oas-truth': patch
---

A recursive Valibot component type-checks when a `not`, an `unevaluatedProperties` or a `patternProperties` stands beside its `allOf`, `anyOf` or `oneOf`. The input is checked before the combinator reads it, so the input type of the schema is `unknown`, and the type written for the component now says so. It named what the combinator takes, which TypeScript refused.
