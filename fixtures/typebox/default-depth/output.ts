import { Type, type Static } from 'typebox'

const CountSchema = Type.Integer()

export const DefaultsSchema = Type.Object({
  loose: Type.Optional(
    Type.Object(
      { n: Type.Optional(Type.Union([Type.Integer(), Type.String()])) },
      { default: { n: 5, extra: 'x' } },
    ),
  ),
  record: Type.Optional(Type.Record(Type.String(), Type.Integer(), { default: { a: 1 } })),
  pattern: Type.Optional(
    Type.Object(
      { id: Type.Optional(Type.String()) },
      { patternProperties: { '^n': Type.Integer() }, default: { id: 'a', n1: 2 } },
    ),
  ),
  tuple: Type.Optional(
    Type.Array(Type.Unknown(), { prefixItems: [Type.Integer(), Type.String()], default: [3, '4'] }),
  ),
  list: Type.Optional(Type.Array(Type.Unknown(), { prefixItems: [Type.Integer()], default: [4] })),
  ref: Type.Optional(Type.Object({ count: Type.Optional(CountSchema) }, { default: { count: 5 } })),
  big: Type.Optional(Type.Object({ b: Type.Optional(Type.BigInt()) })),
})

export type Defaults = Static<typeof DefaultsSchema>
