---
'schema-truth': patch
---

On the string wire, Effect gives a default beside a `$ref`, a combinator or an array as the decoded value whenever what the node holds reads text, whatever `x-coerce` the node itself carries. With `x-coerce: false` on such a node the default was decoded through the text reader: the output did not compile, and a missing parameter failed with `Expected string`.
