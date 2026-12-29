import { Effect, Schema, SchemaIssue, SchemaTransformation } from 'effect'

export const SearchSchema = Schema.Struct({
  filter: Schema.optionalKey(
    ((s) =>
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
      >)(Schema.Struct({ q: Schema.optionalKey(Schema.String) })),
  ),
  page: Schema.optionalKey(
    Schema.String.check(Schema.isPattern(/^-?(?:0|[1-9]\d*)$/))
      .pipe(
        Schema.decodeTo(
          Schema.Finite,
          SchemaTransformation.transform({
            decode: (input) => globalThis.Number(input),
            encode: (output) => globalThis.String(output),
          }),
        ),
      )
      .check(Schema.isInt()),
  ),
})

export type Search = typeof SearchSchema.Type
