---
'schema-truth': patch
---

ArkType: an object's `x-properties-message` beside an `allOf` / `anyOf` / `oneOf` is no longer replaced by the node's OpenAPI `description`. The description now describes the combinator alone, so a value no branch takes still reports it.
