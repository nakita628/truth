---
'schema-truth': patch
---

ArkType: a root that refers to itself (`"$ref": "#"`) loads. Without definitions its module threw `ParseError: ... is unresolvable`, and with the `readonly` option, an `x-readonly` or an `x-brand` it overflowed the stack. Like a recursive definition, such a root is left mutable and without its brand; the values it takes are the same.
