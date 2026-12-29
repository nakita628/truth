import { Effect, Schema, SchemaIssue, SchemaTransformation } from 'effect'

const CountSchema = Schema.Number.check(Schema.isInt())

const NameSchema = Schema.String

export const FilterSchema = Schema.Unknown.pipe(
  Schema.decodeTo(
    Schema.Unknown,
    SchemaTransformation.transformEffect<unknown, unknown>({
      decode: (input) => {
        if (typeof input !== 'string') return Effect.succeed(input)
        try {
          return Effect.succeed(globalThis.JSON.parse(input))
        } catch {
          return Effect.fail(new SchemaIssue.InvalidValue({ message: 'Invalid JSON' }, input))
        }
      },
      encode: (output) => Effect.succeed(output),
    }),
  ),
  Schema.decodeTo(
    Schema.Struct({ name: Schema.optionalKey(NameSchema), count: Schema.optionalKey(CountSchema) }),
  ),
)

export type Filter = typeof FilterSchema.Type
