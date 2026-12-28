import { Schema } from 'effect'

type Schema = { readonly name: string; readonly of?: Schema }

const SchemaSchema: Schema.Schema<Schema> = Schema.Struct({
  name: Schema.String,
  of: Schema.optionalKey(Schema.suspend(() => SchemaSchema)),
})

const SchemaSchemaSchema = Schema.String

export const RegistrySchema = Schema.Struct({
  schema: Schema.optionalKey(SchemaSchema),
  label: Schema.optionalKey(SchemaSchemaSchema),
})

export type Registry = typeof RegistrySchema.Type
