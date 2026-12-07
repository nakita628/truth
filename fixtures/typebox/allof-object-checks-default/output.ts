import { Type, type Static } from 'typebox'

export const Defaulted = Type.Intersect([
  Type.Object({ b: Type.Optional(Type.Any()) }, { maxProperties: 1 }),
  Type.Object({ c: Type.Optional(Type.String({ default: 'd' })) }),
])

export type Defaulted = Static<typeof Defaulted>
