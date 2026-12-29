import { Effect, Schema, SchemaIssue, SchemaTransformation } from 'effect'

export const IdsSchema = ((s) =>
  Schema.Unknown.pipe(
    Schema.decodeTo(
      Schema.Unknown,
      SchemaTransformation.transform<unknown, unknown>({
        decode: (input) => (input === '' ? undefined : input),
        encode: (output) => output,
      }),
    ),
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
    typeof s.Encoded | '',
    typeof s.DecodingServices,
    typeof s.EncodingServices
  >)(Schema.Array(Schema.Number.check(Schema.isInt())))

export type Ids = typeof IdsSchema.Type
