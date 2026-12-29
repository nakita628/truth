import { Schema, SchemaTransformation } from 'effect'

export const HeadersSchema = Schema.Struct({
  'x-ids': Schema.optionalKey(
    Schema.Unknown.pipe(
      Schema.decodeTo(
        Schema.Unknown,
        SchemaTransformation.transform<unknown, unknown>({
          decode: (input) => {
            if (typeof input !== 'string') return input
            const text = input
            return text === '' ? [] : text.split(',')
          },
          encode: (output) => output,
        }),
      ),
      Schema.decodeTo(
        Schema.Unknown.pipe(
          Schema.decodeTo(
            Schema.Unknown,
            SchemaTransformation.transform<unknown, unknown>({
              decode: (input) =>
                input === undefined || globalThis.Array.isArray(input) ? input : [input],
              encode: (output) => output,
            }),
          ),
          Schema.decodeTo(
            Schema.Array(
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
          ),
        ),
      ),
    ),
  ),
})

export type HeadersType = typeof HeadersSchema.Type
