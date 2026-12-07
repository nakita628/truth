---
'schema-truth': patch
---

Check `unevaluatedProperties` beside an `anyOf` or `oneOf` in every target (TypeBox: `false` only), refusing a key that no member names. A key that any member names counts as evaluated, even when only a failing member names it, so a valid value is never refused.
