import { Type, type Static } from 'typebox'

export const ContactsSchema = Type.Object({
  contact: Type.Optional(
    Type.Intersect([
      Type.Object({ name: Type.String() }),
      Type.Unsafe<unknown>({ not: Type.Null() }),
    ]),
  ),
  method: Type.Optional(
    Type.Intersect([
      Type.Object({
        name: Type.String(),
        email: Type.Optional(Type.String()),
        phone: Type.Optional(Type.String()),
      }),
      Type.Unsafe<unknown>({
        not: Type.Unsafe<any>(
          Type.Union([
            Type.Object({ email: Type.Any(), phone: Type.Any() }),
            Type.String(),
            Type.Number(),
            Type.Boolean(),
            Type.Null(),
            Type.Array(Type.Unknown()),
          ]),
        ),
      }),
    ]),
  ),
  code: Type.Optional(
    Type.Intersect([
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
      Type.Unsafe<unknown>({ not: Type.Literal('ab') }),
    ]),
  ),
})

export type Contacts = Static<typeof ContactsSchema>
