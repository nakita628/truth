---
'schema-truth': minor
---

**Breaking:** the Zod, Valibot, Effect, TypeBox and ArkType modules name a schema's `const` `<Name>Schema` and its type `<Name>`, and declare no `_Name` types beside them:

```ts
import * as z from 'zod'

const AddressSchema = z.object({ city: z.string().exactOptional() })

export const UserSchema = z.object({ name: z.string(), address: AddressSchema.exactOptional() })

export type User = z.infer<typeof UserSchema>
```

A title or a definition that already ends in `Schema` is not given it twice (`UserSchema` declares `UserSchema` and `User`). A document without a title keeps `Schema` for both, and Effect keeps `Schema_`. Valibot's type is `User`, no longer `UserOutput`.

A definition refers to another by its `const`, declared ahead of it. A reference to one declared after it, as in a cycle, is read in each library's own form: a getter in Zod, `v.lazy` in Valibot and `Schema.suspend` in Effect. Only a `const` such a reference joins carries a type, written out under the name the module exports for it (`type Node = …` beside `const NodeSchema: v.GenericSchema<unknown, Node>`). A Zod cycle that an object property closes needs none.
