import { Type, type Static } from 'typebox'

export const InnerDefaultSchema = Type.Object({
  p: Type.Optional(
    Type.Intersect([
      Type.Object({ b: Type.Optional(Type.String()) }),
      Type.Object({ c: Type.Optional(Type.String({ default: 'd' })) }),
    ]),
  ),
})

export type InnerDefault = Static<typeof InnerDefaultSchema>
