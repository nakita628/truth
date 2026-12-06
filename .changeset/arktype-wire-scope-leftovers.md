---
'schema-truth': patch
---

ArkType: a nullable wire union (`oneOf` with a `null` member, `type: ['integer', 'boolean', 'null']`, or `nullable: true`) takes `null` inside its ordered union instead of failing when the module loads. In a scope, a wire union member that names an alias and a wire object with a property named like an `Object.prototype` member now resolve the alias. A draft 2019-09 `items` list is read as a prefix tuple, with `additionalItems` or `unevaluatedItems` holding the elements after it.
