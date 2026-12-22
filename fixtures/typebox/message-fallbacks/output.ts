import { Type, type Static } from 'typebox'

export const FallbacksSchema = Type.Object({
  tags: Type.Optional(
    Type.Array(Type.String(), {
      minItems: 1,
      maxItems: 2,
      uniqueItems: true,
      errorMessage: {
        type: 'bad tags',
        minItems: 'bad tags',
        maxItems: 'too many tags',
        uniqueItems: 'bad tags',
      },
    }),
  ),
  name: Type.Optional(Type.String({ minLength: 2, errorMessage: 'bad name' })),
  code: Type.Optional(Type.String({ minLength: 2 })),
})

export type Fallbacks = Static<typeof FallbacksSchema>
