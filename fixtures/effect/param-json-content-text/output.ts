import { Effect, Schema, SchemaIssue, SchemaTransformation } from 'effect'

export const QuerySchema = Schema.Unknown.pipe(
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
  Schema.decodeTo(Schema.String),
)

export type Query = typeof QuerySchema.Type
