import * as z from 'zod'

const Schema = z.object({
  name: z.string(),
  get of() {
    return Schema.exactOptional()
  },
})

const SchemaSchemaSchema = z.string()

export const RegistrySchema = z.object({
  schema: Schema.exactOptional(),
  label: SchemaSchemaSchema.exactOptional(),
})

export type Registry = z.infer<typeof RegistrySchema>
