---
'schema-truth': minor
---

Add `ownValue(table, key)`: what `table` holds under `key` as a member of its own, and `undefined` for any other key, typed as what the table holds. It is the read for a name a document supplies, where `table[name]` answers `constructor` with what every object inherits.

`NUMBER_RANGES`, `FORMAT_PATTERNS` and `OPENAPI_COMPONENT_SUFFIX_MAP` are written `as const`, so each is typed as the table it is: a member has its literal type, and the first two have no index signature. `NUMBER_RANGES[format]` and `FORMAT_PATTERNS[format]` with a `format` of type `string` no longer compile; read them with `ownValue(NUMBER_RANGES, format)`. The values are the same.
