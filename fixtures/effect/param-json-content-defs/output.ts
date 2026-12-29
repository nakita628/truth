import { Effect, Schema, SchemaIssue, SchemaTransformation } from 'effect'

const CountSchema = Schema.Number.check(Schema.isInt())

const NameSchema = Schema.String

export const FilterSchema = ((s) =>
  Schema.Unknown.pipe(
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
    Schema.decodeTo(s),
  ) as Schema.Codec<
    typeof s.Type,
    typeof s.Encoded,
    typeof s.DecodingServices,
    typeof s.EncodingServices
  >)(
  Schema.Struct({ name: Schema.optionalKey(NameSchema), count: Schema.optionalKey(CountSchema) }),
)

export type Filter = typeof FilterSchema.Type
