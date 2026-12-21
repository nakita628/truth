---
'oas-truth': patch
---

`toIdentifierPascalCase` and `makeSafeKey` are schema-truth's own, re-exported, and a `$ref` is decoded with schema-truth's `safeDecode`: the copies oas-truth kept are gone. Nothing generated changes.
