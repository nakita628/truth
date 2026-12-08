---
'schema-truth': patch
---

On the string wire, Valibot reads the text `null` ahead of a nullable `$ref`, combinator or array by what the node holds, as it spells the node's default, not by the `x-coerce` beside it. With `x-coerce: false` beside a `$ref` whose definition reads text, `?p=null` reached the definition as the text `"null"` and was refused.
