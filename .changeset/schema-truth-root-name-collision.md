---
'schema-truth': patch
---

Zod, Valibot, Effect, TypeBox and ArkType: a root keeps what it asserts when its title spells the `const` of one of its definitions. With the title `OrderSchema` (or `Order`) over a required `order` that refers to `#/$defs/Order`, the module was the definition alone, so `{}` and `{ "order": 42 }` passed. The root is now `OrderSchema` and the definition `OrderSchemaSchema`. A definition is still written as the root when the root is a `$ref` to it, says the same, or says nothing but `type: "object"` under its name.

Three related names are fixed as well. Two definitions that spell one `const` (`user` and `User`) declared `UserSchema` twice, and are now `UserSchema` and `UserSchemaSchema`. Where the root is a `$ref` to a definition, a `#` in another definition names that root, and is no longer read as the definition it stands in. Effect declares the type `Schema_` once, where a definition refers to `#` in a document without a title.
