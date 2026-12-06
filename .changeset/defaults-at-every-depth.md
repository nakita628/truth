---
'schema-truth': patch
---

An object or array default is read against the schema at every depth: the declared keys of a loose object are read by their properties, a record or pattern value by its schema, and a tuple by its positions (and the rest by `unevaluatedItems`). TypeBox also reads a draft-04 `items` list and nested `$ref`s as it emits them, and drops a default that puts a number into a nested `Type.BigInt`, so `Value.Default` fills only values `Value.Check` accepts.
