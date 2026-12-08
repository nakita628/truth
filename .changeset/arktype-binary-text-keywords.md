---
'schema-truth': patch
---

ArkType: a `format: binary` string is a `File` without the text keywords beside it. `minLength`, `maxLength`, `pattern`, `x-trim` and the other string checks used to be stacked on the `File`, which did not type-check (`TS2488`) and threw or refused every value at runtime.
