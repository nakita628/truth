import { Type, type Static } from 'typebox'

export const Schema = Type.Object({
  review_target: Type.Optional(
    Type.Union([
      Type.Intersect([
        Type.String({ minLength: 1, maxLength: 96 }),
        Type.Unsafe<unknown>({ not: Type.String({ pattern: '[^A-Za-z0-9_]' }) }),
      ]),
      Type.Null(),
    ]),
  ),
  id: Type.Intersect([
    Type.Union([Type.String(), Type.Null()]),
    Type.Unsafe<unknown>({ not: Type.Literal('root') }),
  ]),
})

export type Schema = Static<typeof Schema>
