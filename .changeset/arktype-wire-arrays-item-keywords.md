---
'schema-truth': patch
---

ArkType: a nullable wire array parameter loads and takes `null`; scoped wire parameters read their `null` text and serialization in definition syntax, so they resolve scope aliases; `items: false` without `prefixItems` allows only `[]`; `unevaluatedItems` without `prefixItems` or `items` holds every element; and a scoped wire union builds its branches once.
