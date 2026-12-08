---
'schema-truth': patch
---

A node with a `$ref`, `type: 'array'` and `items` that is a `$ref` is read as the reference and the array together wherever a generator meets it, so it keeps its `default`, `nullable`, metadata and, on the string wire, the read of a parameter sent once. The emitters wrote a bare array of the items for such a node.
