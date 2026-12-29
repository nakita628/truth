import { Effect, Schema, SchemaIssue, SchemaTransformation } from 'effect'

type Filter = { readonly x?: string; readonly back?: Search }

const FilterSchema: Schema.Schema<Filter> = Schema.Struct({
  x: Schema.optionalKey(Schema.String),
  back: Schema.optionalKey(Schema.suspend(() => SearchSchema)),
})

export type Search = { readonly filter?: Filter; readonly q?: string }

export const SearchSchema: Schema.Schema<Search> = Schema.Struct({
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
      >)(FilterSchema),
  ),
  q: Schema.optionalKey(Schema.String),
})
