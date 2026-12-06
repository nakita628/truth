import { Type, type Static } from 'typebox'

export const Open = Type.Object({
  open: Type.Optional(Type.Object({ a: Type.Optional(Type.String()) })),
  counted: Type.Optional(Type.Object({}, { minProperties: 2 })),
  cond: Type.Optional(
    Type.Object(
      { a: Type.Optional(Type.String()), b: Type.Optional(Type.String()) },
      {
        if: Type.Object({ a: Type.Literal('x') }),
        then: Type.Unsafe<unknown>({ required: ['b'] }),
      },
    ),
  ),
})

export type Open = Static<typeof Open>
