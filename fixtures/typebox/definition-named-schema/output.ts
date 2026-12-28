import { Type, type Static } from 'typebox'

export const RegistrySchema = Type.Cyclic(
  {
    Schema: Type.Object({ name: Type.String(), of: Type.Optional(Type.Ref('Schema')) }),
    SchemaSchemaSchema: Type.String(),
    RegistrySchema: Type.Object({
      schema: Type.Optional(Type.Ref('Schema')),
      label: Type.Optional(Type.Ref('SchemaSchemaSchema')),
    }),
  },
  'RegistrySchema',
)

export type Registry = Static<typeof RegistrySchema>
