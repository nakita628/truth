// FIXME: JSON Schema `not` is not enforced by this generator; TypeBox v1 has no runtime `Type.Not` and `Value.Check` ignores the keyword (the schema is generated without it)

import { Type, type Static } from 'typebox'

export const ContactsSchema = Type.Object({
  contact: Type.Optional(Type.Object({ name: Type.String() })),
  method: Type.Optional(
    Type.Object({
      name: Type.String(),
      email: Type.Optional(Type.String()),
      phone: Type.Optional(Type.String()),
    }),
  ),
  code: Type.Optional(
    Type.Unsafe<any>(
      Type.Union([
        Type.Array(Type.Unknown()),
        Type.String({ minLength: 2 }),
        Type.Number(),
        Type.Boolean(),
        Type.Null(),
        Type.Object({}),
      ]),
    ),
  ),
})

export type Contacts = Static<typeof ContactsSchema>
