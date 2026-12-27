import { Schema, SchemaTransformation } from 'effect'

export const FilterSchema = Schema.Struct({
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
      .check(Schema.makeFilter((input) => input !== 3)),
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
      .check(Schema.makeFilter((input) => input !== 3))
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
        ),
      ),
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
      .check(Schema.isInt(), Schema.isGreaterThanOrEqualTo(2))
      .check(Schema.makeFilter((input) => input !== 5))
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
        ),
      ),
  ),
  id: Schema.optionalKey(
    Schema.BigIntFromString.check(
      Schema.isBetweenBigInt({ minimum: -9223372036854775808n, maximum: 9223372036854775807n }),
    ).check(
      Schema.makeFilter(
        (input) =>
          !Schema.is(Schema.BigInt.check(Schema.isLessThanOrEqualToBigInt(globalThis.BigInt(2))))(
            input,
          ),
      ),
    ),
  ),
  level: Schema.optionalKey(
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
    ]).check(
      Schema.makeFilter(
        (input) =>
          !Schema.is(
            Schema.Unknown.check(
              Schema.makeFilter(
                (input) =>
                  !Schema.is(
                    Schema.Unknown.check(
                      Schema.makeFilter(
                        (input) =>
                          typeof input !== 'number' ||
                          Schema.is(Schema.Number.check(Schema.isMultipleOf(5)))(input),
                      ),
                    ),
                  )(input),
              ),
            ).check(
              Schema.makeFilter((input) =>
                Schema.is(
                  Schema.Unknown.check(
                    Schema.makeFilter(
                      (input) =>
                        (typeof input !== 'number' && typeof input !== 'bigint') || input >= 10,
                    ),
                  ),
                )(input),
              ),
            ),
          )(input),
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
    ).check(
      Schema.makeFilter(
        (input) =>
          !Schema.is(
            Schema.Unknown.check(
              Schema.makeFilter(
                (input) =>
                  !globalThis.Array.isArray(input) ||
                  Schema.is(
                    Schema.Array(Schema.Unknown).check(
                      Schema.makeFilter((input) =>
                        input.some((item) => Schema.is(Schema.Literal(3))(item)),
                      ),
                    ),
                  )(input),
              ),
            ),
          )(input),
      ),
    ),
  ),
})

export type Filter = typeof FilterSchema.Type
