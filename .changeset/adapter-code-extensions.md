---
'oas-truth': minor
---

Let a host turn on schema-truth's code extensions through the adapter: `makeAdapter(lib, { unsafeCodeExtensions: true })`. The option is handed on to every schema the adapter emits (`toExpression`, `toExpressionParts`, `makeSchemaDeclarations`), is off by default, and changes nothing for TypeBox.
