---
'schema-truth': patch
---

- **Every target:** object keywords beside a combinator with `unevaluatedProperties: true` now apply. `true` holds nothing, so it no longer keeps them unchecked.
- **ArkType, readonly scope:** a document with non-recursive `$defs` emitted with `readonly: true` now loads. The readonly object goes through the scope in a thunk, since a definition has no `.readonly()`.
- **ArkType, nullable `x-readonly`:** a nullable `x-readonly` array or object is made readonly before `null` joins it, so it type-checks.
