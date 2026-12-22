import { Schema } from 'effect'

export const BesideSchema = Schema.Struct({
  batch: Schema.optionalKey(
    Schema.Array(Schema.Struct({ sku: Schema.String }))
      .check(Schema.isMinLength(1))
      .check(
        Schema.makeFilter((input) =>
          Schema.is(
            Schema.Union([
              Schema.Unknown.check(
                Schema.makeFilter(
                  (input) =>
                    !globalThis.Array.isArray(input) ||
                    Schema.is(Schema.Array(Schema.Unknown).check(Schema.isMaxLength(1)))(input),
                ),
              ),
              Schema.Unknown.check(
                Schema.makeFilter(
                  (input) =>
                    !globalThis.Array.isArray(input) ||
                    Schema.is(Schema.Array(Schema.Unknown).check(Schema.isMinLength(3)))(input),
                ),
              ),
            ]),
          )(input),
        ),
      ),
  ),
  code: Schema.optionalKey(
    Schema.String.annotate({ message: 'a code' }).check(
      Schema.makeFilter(
        (input) =>
          Schema.is(
            Schema.Union([
              Schema.Unknown.check(
                Schema.makeFilter(
                  (input) =>
                    typeof input !== 'string' ||
                    Schema.is(Schema.String.check(Schema.isMaxCodePoints(1)))(input),
                ),
              ),
              Schema.Unknown.check(
                Schema.makeFilter(
                  (input) =>
                    typeof input !== 'string' ||
                    Schema.is(Schema.String.check(Schema.isMinCodePoints(3)))(input),
                ),
              ),
            ]).annotate({ message: 'a code' }),
          )(input),
        { message: 'a code' },
      ),
    ),
  ),
  level: Schema.optionalKey(
    Schema.Number.check(Schema.isInt()).check(
      Schema.makeFilter((input) =>
        Schema.is(
          Schema.Union([
            Schema.Unknown.check(
              Schema.makeFilter(
                (input) =>
                  typeof input !== 'number' ||
                  Schema.is(Schema.Number.check(Schema.isGreaterThanOrEqualTo(10)))(input),
              ),
            ),
            Schema.Unknown.check(
              Schema.makeFilter(
                (input) =>
                  typeof input !== 'number' ||
                  Schema.is(Schema.Number.check(Schema.isLessThanOrEqualTo(0)))(input),
              ),
            ),
          ]),
        )(input),
      ),
    ),
  ),
  label: Schema.optionalKey(
    Schema.Union([Schema.Literal('cover'), Schema.Boolean]).check(
      Schema.makeFilter((input) => Schema.is(Schema.String)(input)),
    ),
  ),
  kind: Schema.optionalKey(Schema.Union([Schema.Literal('a'), Schema.Literal('b')])),
})

export type Beside = typeof BesideSchema.Type
