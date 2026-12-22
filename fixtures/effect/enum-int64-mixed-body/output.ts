import { Schema, SchemaTransformation } from 'effect'

export const RankedSchema = Schema.Struct({
  rank: Schema.Unknown.pipe(
    Schema.decodeTo(
      Schema.Unknown,
      SchemaTransformation.transform({
        decode: (input) =>
          input === -1
            ? -1n
            : input === 2
              ? 2n
              : input === 7
                ? 7n
                : input === '-1'
                  ? -1n
                  : input === '2'
                    ? 2n
                    : input,
        encode: (output) => output,
      }),
    ),
  ).pipe(Schema.decodeTo(Schema.Literals(['none', '7', -1n, 2n, 7n]))),
})

export type Ranked = typeof RankedSchema.Type
