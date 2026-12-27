---
'schema-truth': patch
---

A list of types with `array` or `object` beside another type is the union of them. `{ "type": ["array", "string"] }` was a string only, so every array was refused. TypeBox did so for every list, `["string", "number"]` included; a `default` there is written as the document has it (`5`, no longer `"5"`).
