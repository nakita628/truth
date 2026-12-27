import { Schema, SchemaTransformation } from 'effect'

export const QuerySchema = Schema.StructWithRest(
  Schema.Struct({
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
        .check(Schema.isInt())
        .check(
          Schema.makeFilter(
            (input) =>
              !Schema.is(Schema.Number.check(Schema.isInt(), Schema.isLessThanOrEqualTo(2)))(input),
          ),
        ),
    ),
    size: Schema.optionalKey(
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
        .check(Schema.isInt())
        .check(
          Schema.makeFilter(
            (input) =>
              !Schema.is(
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
                  .check(Schema.isInt(), Schema.isGreaterThanOrEqualTo(10)),
              )(input) ||
              Schema.is(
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
                  .check(Schema.isInt(), Schema.isMultipleOf(5)),
              )(input),
            { message: 'step of 5' },
          ),
        ),
    ),
    tags: Schema.optionalKey(
      Schema.Unknown.pipe(
        Schema.decodeTo(
          Schema.Unknown,
          SchemaTransformation.transform<unknown, unknown>({
            decode: (input) =>
              input === undefined || globalThis.Array.isArray(input) ? input : [input],
            encode: (output) => output,
          }),
        ),
        Schema.decodeTo(Schema.Array(Schema.String)),
      ).check(
        Schema.makeFilter(
          (input) => !Schema.is(Schema.Array(Schema.Unknown).check(Schema.isMaxLength(1)))(input),
        ),
      ),
    ),
    ids: Schema.optionalKey(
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
          ).check(
            Schema.makeFilter((input) =>
              input.some((item) =>
                Schema.is(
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
                    .check(Schema.isInt(), Schema.isGreaterThanOrEqualTo(5)),
                )(item),
              ),
            ),
          ),
        ),
      ),
    ),
    limit: Schema.optionalKey(
      Schema.Union([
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
        Schema.String.check(
          Schema.isPattern(/^(?:true|1|yes|on|y|enabled|false|0|no|off|n|disabled)$/i),
        ).pipe(
          Schema.decodeTo(
            Schema.Boolean,
            SchemaTransformation.transform({
              decode: (input) => /^(?:true|1|yes|on|y|enabled)$/i.test(input),
              encode: (output) => (output ? 'true' : 'false'),
            }),
          ),
        ),
      ]).check(Schema.makeFilter((input: unknown) => input !== 0)),
    ),
    from: Schema.optionalKey(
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
    to: Schema.optionalKey(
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
  }),
  [Schema.Record(Schema.String, Schema.Unknown)],
).check(
  Schema.makeFilter(
    (input) =>
      !globalThis.Object.hasOwn(input, 'from') ||
      Schema.is(
        Schema.Struct({
          to: Schema.optionalKey(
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
              .check(Schema.isInt(), Schema.isGreaterThanOrEqualTo(5)),
          ),
        }),
      )(input),
  ),
)

export type Query = typeof QuerySchema.Type
