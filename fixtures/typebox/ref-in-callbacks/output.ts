import { Type, type Static } from 'typebox'

const BaseSchema = Type.Object({ meta: Type.String() })

const NeedsKindSchema = Type.Object({ kind: Type.String() })

export const DocSchema = Type.Object(
  {
    a: Type.Optional(Type.String()),
    list: Type.Optional(Type.Array(Type.Object({}), { contains: BaseSchema, minContains: 1 })),
    kind: Type.Optional(Type.String()),
  },
  {
    patternProperties: { '^p-': BaseSchema },
    dependentSchemas: { a: NeedsKindSchema },
    unevaluatedProperties: BaseSchema,
    errorMessage: { properties: 'bad doc' },
  },
)

export type Doc = Static<typeof DocSchema>
