---
'schema-truth': patch
---

ArkType: a `not` that is only a `$ref` is checked. It was left out, so `{ "type": "string", "not": { "$ref": "#/$defs/Reserved" } }` took what `Reserved` takes.
