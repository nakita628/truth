import { Type, type Static } from 'typebox'

export const GlyphSchema = Type.Object({
  one: Type.Optional(Type.String({ pattern: '^.$' })),
  few: Type.Optional(Type.String({ pattern: '^.{1,3}$' })),
  other: Type.Optional(Type.String({ pattern: '^[^a]$' })),
  solid: Type.Optional(Type.String({ pattern: '^\\S$' })),
  names: Type.Optional(Type.Object({}, { propertyNames: Type.String({ pattern: '^.$' }) })),
  fields: Type.Optional(Type.Object({}, { patternProperties: { '^.$': Type.String() } })),
})

export type Glyph = Static<typeof GlyphSchema>
