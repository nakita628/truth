---
'schema-truth': patch
'oas-truth': patch
---

Read `~1` and `~0` in a `$ref` as `/` and `~` (RFC 6901). `#/$defs/pets~1dog` names the definition
`pets/dog`, but the generated code named a `Pets1dogSchema` that nothing declares, so it did not load.
