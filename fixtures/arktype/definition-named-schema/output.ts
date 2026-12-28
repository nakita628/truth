import { scope } from 'arktype'

const types = scope({
  Schema: [
    { name: 'string', 'of?': 'Schema' },
    '&',
    [
      'object',
      ':',
      (data, ctx) =>
        (!globalThis.Array.isArray(data) && typeof data !== 'function') || ctx.mustBe('an object'),
    ],
  ],
  SchemaSchemaSchema: 'string',
  RegistrySchema: [
    { 'schema?': 'Schema', 'label?': 'SchemaSchemaSchema' },
    '&',
    [
      'object',
      ':',
      (data, ctx) =>
        (!globalThis.Array.isArray(data) && typeof data !== 'function') || ctx.mustBe('an object'),
    ],
  ],
}).export()

export const RegistrySchema = types.RegistrySchema

export type Registry = typeof RegistrySchema.infer
