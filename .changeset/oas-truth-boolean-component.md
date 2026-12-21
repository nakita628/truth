---
'oas-truth': patch
---

A component that is a boolean schema, which OpenAPI 3.1 allows (`Retired: false`), is handed to the library as it is. It was rebuilt as an object, so `false` became `{}` and took any value: a property that referenced it accepted what the document forbids (`z.any()` where `z.never()` was meant). `true` still takes any value.
