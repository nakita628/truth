---
'schema-truth': patch
'oas-truth': patch
---

ArkType: inside a scope, `x-readonly`, `x-brand` and the code-extension wrappers are written as a thunk through the scope (`() => $.type(def).readonly()`), so a wrapped definition that names a scope alias loads instead of throwing "is unresolvable". oas-truth declares such a `$`-named scope in its cyclic declarations.
