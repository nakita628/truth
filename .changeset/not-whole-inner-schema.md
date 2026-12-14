---
'schema-truth': patch
---

Read the whole schema under `not` in Zod, Valibot, Effect Schema and ArkType. A `not` with a `type` beside other keywords was read by its `type` alone, so `not: { type: 'string', maxLength: 1 }` refused every string; it now refuses only a string of at most one character. A `not` that holds a keyword without a type (`not: { pattern: '...' }`) and, in Effect Schema and ArkType, a combinator was not checked at all, and now is.
