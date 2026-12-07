---
'schema-truth': patch
---

Zod, Valibot, Effect Schema and ArkType compile each `patternProperties` and evaluated-key pattern once per check instead of once per key. A pattern that does not compile still throws when the check runs, not when the module loads.
