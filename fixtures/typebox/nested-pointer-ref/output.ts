import { Type, type Static } from 'typebox'

export const ApiSchema = Type.Cyclic(
  {
    NodeSchema: Type.Object({ children: Type.Optional(Type.Array(Type.Ref('NodeSchema'))) }),
    TagSchema: Type.Object({ label: Type.Optional(Type.String()) }),
    ApiSchema: Type.Object({
      name: Type.String(),
      spec: Type.Optional(
        Type.Object({
          tags: Type.Optional(Type.Array(Type.Ref('TagSchema'))),
          root: Type.Optional(Type.Ref('NodeSchema')),
        }),
      ),
    }),
  },
  'ApiSchema',
)

export type Api = Static<typeof ApiSchema>
