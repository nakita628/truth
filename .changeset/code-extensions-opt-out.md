---
'oas-truth': minor
---

Let a host leave schema-truth's code extensions out: `makeAdapter(lib, { unsafeCodeExtensions: false })` hands `unsafeCodeExtensions: false` to every schema the adapter emits, through `toExpression`, `toExpressionParts` and `makeSchemaDeclarations` alike, so `x-codec`, `x-transform`, `x-refine` and the rest are ignored, as they are in schema-truth by default. Without the option, or with `true`, the adapter reads them as before. A host that takes no code from the documents it reads, such as one that reads them from outside its trust boundary, can now stay on the current oas-truth.
