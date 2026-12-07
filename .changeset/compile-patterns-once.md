---
'schema-truth': patch
---

Zod, Valibot, Effect Schema and ArkType compile each `patternProperties` and evaluated-key pattern at most once per check, on first use, instead of once per key. A pattern that does not compile still throws only when a key is tested against it.
