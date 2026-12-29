---
'oas-truth': minor
---

**Breaking:** with `exportTypes`, a component schema whose key is another component's constant name (`FooSchema` beside `Foo`) exports its type as `FooSchemaType`, so it no longer shares the name `FooSchema` with the other component's constant. A type name already taken by another component gets a number after it (`FooSchemaType2`, `CompileType2`).
