import * as v from 'valibot'

type Schema = { name: string; of?: Schema }

const Schema: v.GenericSchema<unknown, Schema> = v.object({
  name: v.string(),
  of: v.exactOptional(v.lazy(() => Schema)),
})

const SchemaSchemaSchema = v.string()

export const RegistrySchema = v.object({
  schema: v.exactOptional(Schema),
  label: v.exactOptional(SchemaSchemaSchema),
})

export type Registry = v.InferOutput<typeof RegistrySchema>
