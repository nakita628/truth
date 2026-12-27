import { Type, type Static } from 'typebox'

export const PatternSchema = Type.Object({
  word: Type.Optional(Type.String({ pattern: /^(pay|details)$/iu })),
  phone: Type.Optional(Type.String({ pattern: '^\\d{3}-\\d{4}$' })),
  snake: Type.Optional(Type.String({ pattern: '^[a-z]+_[a-z]+$' })),
  mail: Type.Optional(Type.String({ pattern: '^\\w+@\\w+$' })),
  brace: Type.Optional(Type.String({ pattern: '^\\{a\\}$' })),
  square: Type.Optional(Type.String({ pattern: '^a\\]$' })),
  headers: Type.Optional(Type.Object({}, { propertyNames: Type.String({ pattern: /^x-/iu }) })),
  fields: Type.Optional(Type.Object({}, { patternProperties: { '^x_': Type.String() } })),
})

export type Pattern = Static<typeof PatternSchema>
